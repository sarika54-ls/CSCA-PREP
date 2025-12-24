
/**
 * MOCK EMAIL SERVICE (Simulation)
 * 
 * In a production environment:
 * 1. This frontend would call a backend API (Node.js/Express).
 * 2. The backend would use a service like Nodemailer (Gmail) or SendGrid.
 * 3. The backend would generate the PDF using a library like 'pdfkit' or 'puppeteer'
 *    and attach the buffer to the email.
 */

export interface EmailData {
  to: string;
  name: string;
  hallTicket?: string;
  examDate?: string;
  examTime?: string;
  subjects?: string[];
  amount?: number;
  hasAttachment?: boolean;
}

export const simulateEmailResponse = async (type: 'REGISTRATION' | 'PAYMENT_SUCCESS', data: EmailData): Promise<boolean> => {
  console.group(`📧 [MOCK SMTP] Sending Email: ${type}`);
  console.log(`To: ${data.to}`);
  
  if (type === 'REGISTRATION') {
    console.log(`Subject: CSCA Prep Test Registration Successful`);
    console.log(`Body: Hello ${data.name}, your registration is successful. Your temporary Hall Ticket ID is ${data.hallTicket}. Please complete payment to finalize your seat.`);
  } else {
    console.log(`Subject: CSCA Prep Test Confirmed – Hall Ticket Generated`);
    console.log(`Body: Hello ${data.name},

  Your payment of $${data.amount}.00 has been successfully received.
  Your CSCA Preparatory Test is now confirmed.

  Selected Subjects: ${data.subjects?.join(', ')}
  Hall Ticket Number: ${data.hallTicket}
  Exam Date: ${data.examDate ?? 'Not set'}
  Exam Time: ${data.examTime ?? 'Not set'}

  [SYSTEM NOTE]: A high-resolution PDF copy of your Hall Ticket and Payment Receipt has been attached to this email.`);
    
    if (data.hasAttachment) {
      console.log(`📎 Attachment: Hall_Ticket_${data.hallTicket}.pdf (Generated)`);
    }
  }
  console.groupEnd();

  // Simulate network latency for SMTP handshake
  return new Promise((resolve) => setTimeout(resolve, 1500));
};
