import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ApplicationSchema } from "@/lib/validators";
import nodemailer from "nodemailer";

// ==========================================
// 1. IN-MEMORY RATE LIMITER FALLBACK
// ==========================================
const rateLimitMap = new Map<string, { count: number; lastReset: number }>();

function checkLocalRateLimit(ip: string): boolean {
  const now = Date.now();
  const limitWindow = 60 * 1000; // 1 minute window
  const maxRequests = 3; // max 3 submissions per minute

  const rateData = rateLimitMap.get(ip);

  if (!rateData) {
    rateLimitMap.set(ip, { count: 1, lastReset: now });
    return true;
  }

  if (now - rateData.lastReset > limitWindow) {
    rateLimitMap.set(ip, { count: 1, lastReset: now });
    return true;
  }

  if (rateData.count >= maxRequests) {
    return false;
  }

  rateData.count += 1;
  return true;
}

// ==========================================
// 2. UPSTASH REDIS RATE LIMITER (IF CONFIGURED)
// ==========================================
async function checkUpstashRateLimit(ip: string): Promise<boolean> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  
  if (!url || !token) return true; // Skip if credentials are blank

  try {
    // Standard Redis token-bucket key
    const key = `rate-limit:apply:${ip}`;
    const cleanUrl = url.replace(/\/$/, "");
    
    // Command to check current value (e.g. INCR key, EXPIRE key 60)
    const response = await fetch(`${cleanUrl}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", key],
        ["EXPIRE", key, 60],
      ]),
    });

    if (!response.ok) throw new Error("Redis REST API error");

    const data = await response.json();
    const count = data[0]?.result; // Incremented value
    
    return count <= 3; // Limit to 3 requests per minute
  } catch (error) {
    console.error("Upstash Redis connection failed, bypassing to local limiter:", error);
    return true; // Bypass to let local limiter handle it
  }
}

// ==========================================
// 3. MAIN ROUTE HANDLER
// ==========================================
export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || req.ip || "127.0.0.1";

    // 1. Rate Limiting Check (Upstash with local IP fallback)
    const isRedisOk = await checkUpstashRateLimit(ip);
    const isLocalOk = checkLocalRateLimit(ip);

    if (!isRedisOk || !isLocalOk) {
      return NextResponse.json(
        { message: "Too many submissions. Please wait 1 minute before submitting again." },
        { status: 429 }
      );
    }

    const body = await req.json();

    // 2. Backend validation via Zod
    const validationResult = ApplicationSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { message: "Invalid form input. Please fix the highlighted errors.", errors: validationResult.error.issues },
        { status: 400 }
      );
    }

    const { name, email, phone, message, roleInterest, resumeUrl } = validationResult.data;

    // 3. Insert into Database
    const submission = await db.submission.create({
      data: {
        name,
        email,
        phone,
        message,
        roleInterest,
        resumeUrl,
      },
    });

    // 4. Send Confirmation Email (Nodemailer)
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.mailtrap.io",
      port: parseInt(process.env.SMTP_PORT || "2525"),
      auth: {
        user: process.env.SMTP_USER || "",
        pass: process.env.SMTP_PASSWORD || "",
      },
    });

    const mailHtml = `
      <div style="font-family: 'Outfit', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #fcf8fa; padding: 40px; border-radius: 16px; border: 1px solid rgba(233,30,140,0.1); max-width: 600px; margin: 0 auto; color: #2d3748;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #E91E8C; margin: 0; font-size: 28px; font-weight: bold; letter-spacing: -0.5px;">She Can Foundation</h1>
          <p style="color: #9B59B6; font-size: 14px; text-transform: uppercase; letter-spacing: 2px; margin: 5px 0 0 0;">Community Connect Portal</p>
        </div>
        
        <div style="background-color: #ffffff; padding: 30px; border-radius: 12px; box-shadow: 0 4px 12px rgba(233,30,140,0.03); border: 1px solid #f2e6ee;">
          <h2 style="color: #1a202c; font-size: 20px; margin-top: 0;">Hi ${name},</h2>
          <p style="font-size: 15px; line-height: 1.6; color: #4a5568;">
            Thank you for applying to join the She Can Foundation as a <strong>${roleInterest}</strong>! We have successfully received your registration.
          </p>
          <p style="font-size: 15px; line-height: 1.6; color: #4a5568;">
            Our onboarding and community team is currently reviewing your profile and credentials. You can expect to receive a follow-up email from us within 3-5 business days.
          </p>
          
          <div style="background-color: #fdf2f8; border-left: 4px solid #E91E8C; padding: 15px; border-radius: 6px; margin: 25px 0;">
            <p style="margin: 0; font-size: 13px; font-weight: bold; color: #E91E8C; text-transform: uppercase;">Submission Snapshot</p>
            <table style="width: 100%; font-size: 13px; border-collapse: collapse; margin-top: 8px;">
              <tr>
                <td style="padding: 4px 0; color: #718096; width: 100px;">Email:</td>
                <td style="padding: 4px 0; font-weight: 600;">${email}</td>
              </tr>
              <tr>
                <td style="padding: 4px 0; color: #718096;">Phone:</td>
                <td style="padding: 4px 0; font-weight: 600;">${phone}</td>
              </tr>
              <tr>
                <td style="padding: 4px 0; color: #718096;">Interest:</td>
                <td style="padding: 4px 0; font-weight: 600;">${roleInterest}</td>
              </tr>
            </table>
          </div>
          
          <p style="font-size: 14px; line-height: 1.6; color: #718096; margin-bottom: 0;">
            If you have any urgent questions, please feel free to reach out directly to <a href="mailto:support@shecanfoundation.org" style="color: #9B59B6; text-decoration: none; font-weight: 600;">support@shecanfoundation.org</a>.
          </p>
        </div>
        
        <div style="text-align: center; margin-top: 30px; font-size: 12px; color: #a0aec0;">
          <p style="margin: 0;">She Can Foundation • Empowering Women in Tech</p>
          <p style="margin: 5px 0 0 0;">This is an automated verification notification.</p>
        </div>
      </div>
    `;

    // Try sending real email, otherwise write to mock logs
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD) {
      await transporter.sendMail({
        from: '"She Can Foundation" <noreply@shecanfoundation.org>',
        to: email,
        subject: "Application Submitted Successfully — She Can Foundation Portal",
        html: mailHtml,
      });
      console.log(`[EMAIL DISPATCH] Real email confirmation sent to: ${email}`);
    } else {
      console.log("====================================================");
      console.log(`[EMAIL DISPATCH SIMULATION] Sent confirmation to: ${email}`);
      console.log("HTML Mail Template Rendered:");
      console.log(mailHtml);
      console.log("====================================================");
    }

    return NextResponse.json(
      { message: "Application submitted successfully", submission },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error in application submit route:", error);
    return NextResponse.json({ message: "Internal server error during application submit" }, { status: 500 });
  }
}
