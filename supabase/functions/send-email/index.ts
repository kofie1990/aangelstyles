import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface EmailPayload {
  type: 'booking_submitted' | 'booking_confirmed' | 'booking_reminder'
  payload: {
    to: string
    clientName: string
    serviceName: string
    date: string
    time: string
    bookingId: string
  }
}

function getEmailTemplate(type: string, payload: EmailPayload['payload']) {
  const { clientName, serviceName, date, time, bookingId } = payload
  
  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
  }

  const baseStyle = `
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    color: #1a1a1a;
    line-height: 1.6;
  `

  const containerStyle = `
    max-width: 600px;
    margin: 0 auto;
    padding: 40px 20px;
    background-color: #ffffff;
  `

  const headerStyle = `
    background: linear-gradient(135deg, #C4A484 0%, #B8956A 100%);
    color: white;
    padding: 30px;
    text-align: center;
    border-radius: 8px 8px 0 0;
  `

  const contentStyle = `
    padding: 30px;
    background-color: #f9f9f9;
    border-radius: 0 0 8px 8px;
  `

  const cardStyle = `
    background: white;
    padding: 20px;
    border-radius: 8px;
    margin: 20px 0;
    border-left: 4px solid #C4A484;
  `

  const buttonStyle = `
    display: inline-block;
    background: #C4A484;
    color: white;
    padding: 12px 30px;
    text-decoration: none;
    border-radius: 6px;
    margin: 20px 0;
    font-weight: 600;
  `

  switch (type) {
    case 'booking_submitted':
      return {
        subject: `Booking Confirmation - ${serviceName}`,
        html: `
          <div style="${baseStyle}">
            <div style="${containerStyle}">
              <div style="${headerStyle}">
                <h1 style="margin: 0; font-family: 'Dancing Script', cursive; font-size: 36px;">Aangelstyles</h1>
                <p style="margin: 10px 0 0 0; font-size: 18px;">Booking Received!</p>
              </div>
              <div style="${contentStyle}">
                <p style="font-size: 16px;">Hi ${clientName},</p>
                <p>Thank you for booking with Aangelstyles! We've received your booking request and payment proof.</p>
                
                <div style="${cardStyle}">
                  <h3 style="margin-top: 0; color: #C4A484;">Your Booking Details</h3>
                  <p><strong>Service:</strong> ${serviceName}</p>
                  <p><strong>Date:</strong> ${formatDate(date)}</p>
                  <p><strong>Time:</strong> ${time}</p>
                  <p><strong>Booking ID:</strong> ${bookingId}</p>
                </div>

                <div style="background: #fff3e6; padding: 15px; border-radius: 6px; margin: 20px 0;">
                  <p style="margin: 0;"><strong>⏳ What's Next?</strong></p>
                  <p style="margin: 5px 0 0 0;">Your payment proof is being reviewed. We'll send you a confirmation email within 24 hours once your booking is approved.</p>
                </div>

                <div style="margin: 30px 0; padding: 20px; background: white; border-radius: 6px;">
                  <h4 style="margin-top: 0; color: #C4A484;">Important Reminders</h4>
                  <ul style="padding-left: 20px;">
                    <li>Please arrive on time (20-minute grace period)</li>
                    <li>For cornrows/frontal ponytails: Arrive with hair cleaned, washed & blowdried</li>
                    <li>Deposits are non-refundable if you cancel</li>
                    <li>24 hours' notice required for cancellations</li>
                  </ul>
                </div>

                <p>If you have any questions, feel free to reach out to us at <a href="tel:+233593223083">+233 59 322 3083</a></p>
                
                <p style="margin-top: 30px;">
                  Best regards,<br>
                  <strong>Aangelstyles Team</strong>
                </p>
              </div>
            </div>
          </div>
        `
      }

    case 'booking_confirmed':
      return {
        subject: `✅ Booking Confirmed - ${serviceName}`,
        html: `
          <div style="${baseStyle}">
            <div style="${containerStyle}">
              <div style="${headerStyle}">
                <h1 style="margin: 0; font-family: 'Dancing Script', cursive; font-size: 36px;">Aangelstyles</h1>
                <p style="margin: 10px 0 0 0; font-size: 18px;">Your Booking is Confirmed! ✅</p>
              </div>
              <div style="${contentStyle}">
                <p style="font-size: 16px;">Hi ${clientName},</p>
                <p>Great news! Your booking has been confirmed. We can't wait to see you!</p>
                
                <div style="${cardStyle}">
                  <h3 style="margin-top: 0; color: #C4A484;">Confirmed Appointment</h3>
                  <p><strong>Service:</strong> ${serviceName}</p>
                  <p><strong>Date:</strong> ${formatDate(date)}</p>
                  <p><strong>Time:</strong> ${time}</p>
                  <p><strong>Booking ID:</strong> ${bookingId}</p>
                </div>

                <div style="background: #e6f7e6; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #4CAF50;">
                  <p style="margin: 0;"><strong>✅ Payment Approved</strong></p>
                  <p style="margin: 5px 0 0 0;">Your deposit has been verified and your appointment slot is secured.</p>
                </div>

                <div style="text-align: center; margin: 30px 0;">
                  <div style="background: #C4A484; color: white; padding: 20px; border-radius: 8px;">
                    <h3 style="margin: 0 0 10px 0;">📅 Mark Your Calendar!</h3>
                    <p style="margin: 0; font-size: 24px; font-weight: bold;">${formatDate(date)}</p>
                    <p style="margin: 5px 0 0 0; font-size: 20px;">${time}</p>
                  </div>
                </div>

                <div style="margin: 30px 0; padding: 20px; background: white; border-radius: 6px;">
                  <h4 style="margin-top: 0; color: #C4A484;">Before Your Appointment</h4>
                  <ul style="padding-left: 20px;">
                    <li><strong>Arrive on time:</strong> 20-minute grace period applies</li>
                    <li><strong>Hair preparation:</strong> For cornrows/frontal ponytails, arrive with hair cleaned, washed & blowdried</li>
                    <li><strong>Need to reschedule?</strong> Contact us at least 24 hours in advance</li>
                  </ul>
                </div>

                <p>Questions? Call/WhatsApp us: <a href="tel:+233593223083">+233 59 322 3083</a></p>
                
                <p style="margin-top: 30px;">
                  See you soon!<br>
                  <strong>Aangelstyles Team</strong>
                </p>
              </div>
            </div>
          </div>
        `
      }

    case 'booking_reminder':
      return {
        subject: `⏰ Appointment Reminder - ${serviceName} Tomorrow!`,
        html: `
          <div style="${baseStyle}">
            <div style="${containerStyle}">
              <div style="${headerStyle}">
                <h1 style="margin: 0; font-family: 'Dancing Script', cursive; font-size: 36px;">Aangelstyles</h1>
                <p style="margin: 10px 0 0 0; font-size: 18px;">Appointment Reminder ⏰</p>
              </div>
              <div style="${contentStyle}">
                <p style="font-size: 16px;">Hi ${clientName},</p>
                <p>This is a friendly reminder about your upcoming appointment with us!</p>
                
                <div style="${cardStyle}">
                  <h3 style="margin-top: 0; color: #C4A484;">Your Appointment</h3>
                  <p><strong>Service:</strong> ${serviceName}</p>
                  <p><strong>Date:</strong> ${formatDate(date)}</p>
                  <p><strong>Time:</strong> ${time}</p>
                </div>

                <div style="background: #fff3e6; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #FFA726;">
                  <p style="margin: 0;"><strong>⏰ Important Reminder</strong></p>
                  <p style="margin: 5px 0 0 0;">Please arrive on time. After 20 minutes, your appointment will be cancelled and your deposit will be forfeited.</p>
                </div>

                <div style="margin: 30px 0; padding: 20px; background: white; border-radius: 6px;">
                  <h4 style="margin-top: 0; color: #C4A484;">Preparation Checklist</h4>
                  <ul style="padding-left: 20px;">
                    <li>✅ <strong>For cornrows/ponytails:</strong> Wash, clean & blowdry your hair beforehand</li>
                    <li>✅ <strong>Arrive on time:</strong> We have a 20-minute grace period</li>
                    <li>✅ <strong>Need to cancel?</strong> Please let us know ASAP</li>
                  </ul>
                </div>

                <div style="text-align: center; margin: 30px 0;">
                  <a href="tel:+233593223083" style="${buttonStyle}">
                    📞 Call Us: +233 59 322 3083
                  </a>
                </div>

                <p>Looking forward to seeing you!</p>
                
                <p style="margin-top: 30px;">
                  Best regards,<br>
                  <strong>Aangelstyles Team</strong>
                </p>
              </div>
            </div>
          </div>
        `
      }

    default:
      throw new Error(`Unknown email type: ${type}`)
  }
}

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { type, payload }: EmailPayload = await req.json()

    if (!RESEND_API_KEY) {
      throw new Error('RESEND_API_KEY is not set')
    }

    const { subject, html } = getEmailTemplate(type, payload)

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        // Use onboarding@resend.dev for testing until domain is verified
        // Change to 'Aangelstyles <bookings@aangelstyles.com>' after domain verification
        from: 'Aangelstyles <onboarding@resend.dev>',
        to: [payload.to],
        subject,
        html,
      }),
    })

    const data = await res.json()

    if (!res.ok) {
      throw new Error(JSON.stringify(data))
    }

    return new Response(
      JSON.stringify({ success: true, data }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      },
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400 
      },
    )
  }
})
