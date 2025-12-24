
import React, { useState, useRef } from 'react';
import { RegistrationStep, UserData, Subject, AVAILABLE_SUBJECTS } from './types';
import Header from './components/Header';
import StepTracker from './components/StepTracker';
import { generateHallTicketNumber, formatDate } from './utils/helpers';
import { simulateEmailResponse } from './services/EmailService';
import html2canvas from 'https://esm.sh/html2canvas';
import { jsPDF } from 'https://esm.sh/jspdf';

const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<RegistrationStep>(RegistrationStep.REGISTRATION);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [selectedSubjects, setSelectedSubjects] = useState<Subject[]>(AVAILABLE_SUBJECTS);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [notification, setNotification] = useState<{message: string, type: 'info' | 'success'} | null>(null);
  const [examDate, setExamDate] = useState<string>('');
  const [examTime, setExamTime] = useState<string>('');
  
  const ticketRef = useRef<HTMLDivElement>(null);
  const receiptRef = useRef<HTMLDivElement>(null);

  const showNotification = (message: string, type: 'info' | 'success' = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 6000);
  };

  const proceedToPayment = () => {
    if (!examDate || !examTime) {
      alert('Please select preferred exam date and time before continuing.');
      return;
    }
    if (!userData) {
      alert('Please register first.');
      return;
    }
    setUserData({ ...userData, examDate, examTime });
    setCurrentStep(RegistrationStep.PAYMENT);
  };

  const activeSubjects = selectedSubjects.filter(s => s.selected);
  const calculateTotal = (count: number) => {
    if (count === 1) return 3;
    if (count === 2) return 5;
    if (count === 3) return 7;
    if (count >= 4) return 9;
    return 0;
  };
  const totalAmount = calculateTotal(activeSubjects.length);

  // --- STEP 1: REGISTRATION ---
  const handleRegistration = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const fullName = formData.get('fullName') as string;
    const email = formData.get('email') as string;
    const mobile = formData.get('mobile') as string;

    if (!fullName || !email || !mobile) {
      alert("Please fill in all mandatory fields.");
      return;
    }

    const hallTicketNumber = generateHallTicketNumber();
    const newUser = { fullName, email, mobile, hallTicketNumber };
    setUserData(newUser);

    showNotification(`Registration initialized for ${email}...`);
    await simulateEmailResponse('REGISTRATION', {
      to: email,
      name: fullName,
      hallTicket: hallTicketNumber
    });
    
    setCurrentStep(RegistrationStep.SUBJECT_SELECTION);
  };

  // --- STEP 2: SUBJECT SELECTION ---
  const toggleSubject = (id: string) => {
    setSelectedSubjects(prev => 
      prev.map(sub => {
        if (sub.id === id && !sub.isMandatory) {
          return { ...sub, selected: !sub.selected };
        }
        return sub;
      })
    );
  };

  // --- STEP 3: PAYMENT ---
  /**
   * REAL PAYMENT INTEGRATION (e.g., Razorpay):
   * 1. Call Backend: POST /create-order { amount: totalAmount }
   * 2. Receive: order_id
   * 3. Launch SDK: 
   *    const options = {
   *      key: "YOUR_KEY", 
   *      amount: totalAmount * 100, 
   *      order_id: order_id,
   *      handler: function(response) { 
   *         // Verify payment on backend
   *         // Trigger email automation via backend
   *      }
   *    };
   *    const rzp = new Razorpay(options);
   *    rzp.open();
   */
  const handlePayment = async () => {
    setIsProcessingPayment(true);
    
    // Simulate Payment Gateway Handshake
    setTimeout(async () => {
      setIsProcessingPayment(false);
      setPaymentSuccess(true);

      if (userData) {
        showNotification(`Payment Confirmed ($${totalAmount}). Sending automated confirmation...`, 'success');
        
        // Simulating the Backend logic: Send email with PDF attachments
        await simulateEmailResponse('PAYMENT_SUCCESS', {
          to: userData.email,
          name: userData.fullName,
          hallTicket: userData.hallTicketNumber,
          examDate: userData.examDate,
          examTime: userData.examTime,
          subjects: activeSubjects.map(s => s.name),
          amount: totalAmount,
          hasAttachment: true 
        });
      }
    }, 2000);
  };

  // --- STEP 4: MULTI-PDF DOWNLOAD ---
  const downloadAllDocuments = async () => {
    if (!ticketRef.current || !receiptRef.current) return;
    setIsGeneratingPDF(true);
    try {
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: 'a4' });
      
      // Capture Hall Ticket
      const ticketCanvas = await html2canvas(ticketRef.current, { scale: 2, backgroundColor: "#ffffff" });
      const ticketImg = ticketCanvas.toDataURL('image/png');
      pdf.addImage(ticketImg, 'PNG', 20, 20, 400, (ticketCanvas.height * 400) / ticketCanvas.width);
      
      pdf.addPage();
      
      // Capture Receipt
      const receiptCanvas = await html2canvas(receiptRef.current, { scale: 2, backgroundColor: "#ffffff" });
      const receiptImg = receiptCanvas.toDataURL('image/png');
      pdf.addImage(receiptImg, 'PNG', 20, 20, 400, (receiptCanvas.height * 400) / receiptCanvas.width);
      
      pdf.save(`CSCA_Prep_Documents_${userData?.hallTicketNumber}.pdf`);
      showNotification("Documents downloaded successfully", "success");
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      {notification && (
        <div className={`fixed top-6 right-6 z-50 p-4 shadow-2xl border-l-4 flex items-center gap-3 animate-pulse no-print
          ${notification.type === 'success' ? 'bg-emerald-900 border-emerald-400 text-emerald-50' : 'bg-slate-900 border-blue-400 text-slate-50'}`}>
          <div className="text-xs font-bold uppercase tracking-widest">{notification.message}</div>
        </div>
      )}

      <Header />
      <div className="no-print"><StepTracker currentStep={currentStep} /></div>

      <main className="max-w-4xl mx-auto px-6 pb-20 w-full flex-grow">
        
        {currentStep === RegistrationStep.REGISTRATION && (
          <div className="max-w-xl mx-auto prep-card p-10 shadow-lg border-t-4 border-slate-800">
            <h2 className="text-xl font-bold text-slate-900 mb-8 uppercase tracking-tight">Step 1: Applicant Details</h2>
            <form onSubmit={handleRegistration} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Full Name</label>
                <input name="fullName" type="text" required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 focus:border-slate-800 outline-none font-medium" />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Email Address</label>
                <input name="email" type="email" required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 focus:border-slate-800 outline-none font-medium" />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Mobile Number</label>
                <input name="mobile" type="tel" required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 focus:border-slate-800 outline-none font-medium" />
              </div>
              <button type="submit" className="w-full bg-[#0f172a] text-white py-4 font-bold uppercase tracking-widest text-xs hover:bg-slate-800 shadow-md">Register Profile</button>
            </form>
          </div>
        )}

        {currentStep === RegistrationStep.SUBJECT_SELECTION && (
          <div className="max-w-xl mx-auto prep-card p-10 shadow-lg border-t-4 border-slate-800">
            <h2 className="text-xl font-bold text-slate-900 mb-2 uppercase tracking-tight">Step 2: Module Selection</h2>
            <p className="text-slate-500 mb-8 text-xs font-medium">Mathematics is mandatory for all CSCA Preparatory tracks.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Preferred Exam Date</label>
                <input type="date" value={examDate} min={new Date().toISOString().split('T')[0]} onChange={(e)=>setExamDate(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 outline-none" />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Preferred Exam Time</label>
                <select value={examTime} onChange={(e)=>setExamTime(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 outline-none">
                  <option value="">Select time</option>
                  <option value="09:00">09:00 AM</option>
                  <option value="12:00">12:00 PM</option>
                  <option value="15:00">03:00 PM</option>
                  <option value="18:00">06:00 PM</option>
                </select>
              </div>
            </div>
            <div className="space-y-3 mb-8">
              {selectedSubjects.map((sub) => (
                <div key={sub.id} onClick={() => !sub.isMandatory && toggleSubject(sub.id)}
                  className={`flex items-center justify-between p-5 border-2 transition-all cursor-pointer
                    ${sub.selected ? 'border-slate-800 bg-slate-50' : 'border-slate-100 bg-white'}`}>
                  <span className={`font-bold text-sm ${sub.selected ? 'text-slate-900' : 'text-slate-300'}`}>{sub.name}</span>
                  {sub.isMandatory && <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest bg-slate-200 px-2 py-1">Required</span>}
                </div>
              ))}
            </div>
            <div className="p-4 bg-slate-900 text-white flex justify-between items-center mb-8">
              <span className="text-[10px] font-black tracking-widest uppercase">Est. Preparation Fee</span>
              <span className="text-xl font-black">${totalAmount}.00</span>
            </div>
            <button onClick={proceedToPayment} className="w-full bg-[#0f172a] text-white py-4 font-bold uppercase tracking-widest text-xs shadow-md">Continue to Payment</button>
          </div>
        )}

        {currentStep === RegistrationStep.PAYMENT && (
          <div className="max-w-xl mx-auto prep-card p-10 shadow-lg border-t-4 border-slate-800">
            {!paymentSuccess ? (
              <>
                <h2 className="text-xl font-bold text-slate-900 mb-2 uppercase tracking-tight">Step 3: Secure Payment</h2>
                <div className="bg-slate-50 p-6 border-2 border-slate-100 mb-10">
                  <div className="flex justify-between items-center py-4 border-b border-slate-200">
                    <span className="text-[10px] font-black uppercase text-slate-400">Total Modules</span>
                    <span className="font-bold text-slate-900">{activeSubjects.length}</span>
                  </div>
                  <div className="flex justify-between items-center py-6">
                    <span className="text-lg font-black text-slate-900 uppercase">Amount Due</span>
                    <span className="text-2xl font-black text-slate-900">${totalAmount}.00</span>
                  </div>
                </div>
                <button disabled={isProcessingPayment} onClick={handlePayment}
                  className={`w-full py-5 font-bold uppercase tracking-widest text-xs flex items-center justify-center gap-3
                    ${isProcessingPayment ? 'bg-slate-200 text-slate-500' : 'bg-[#0f172a] text-white hover:bg-slate-800'}`}>
                  {isProcessingPayment ? 'Initializing Gateway...' : 'Pay with Razorpay / Card'}
                </button>
              </>
            ) : (
              <div className="text-center py-6">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                </div>
                <h2 className="text-2xl font-black text-slate-900 mb-2 uppercase">Payment Confirmed</h2>
                <p className="text-slate-500 mb-10 text-xs font-medium leading-relaxed">Your Hall Ticket and Payment Receipt have been automatically generated and sent to your email.</p>
                <button onClick={() => setCurrentStep(RegistrationStep.HALL_TICKET)} className="bg-[#0f172a] text-white px-10 py-4 font-bold uppercase tracking-widest text-xs shadow-xl">Download All Documents</button>
              </div>
            )}
          </div>
        )}

        {currentStep === RegistrationStep.HALL_TICKET && userData && (
          <div className="space-y-10 animate-fade-in">
            {/* DOCUMENT AREA: HALL TICKET */}
            <div ref={ticketRef} className="ticket-card bg-white border-2 border-slate-900 p-10 shadow-xl relative overflow-hidden">
               <div className="flex justify-between items-start mb-12">
                <div>
                  <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Official Hall Ticket</h1>
                  <p className="text-[9px] font-bold text-slate-500 uppercase tracking-[0.2em]">CSCA Preparatory Program</p>
                </div>
                <div className="text-right">
                  <p className="text-[8px] font-bold text-slate-400 uppercase">Practice ID</p>
                  <p className="text-lg font-black text-slate-900 mono">{userData.hallTicketNumber}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-10 mb-10">
                <div>
                  <label className="text-[8px] font-bold text-slate-400 uppercase block mb-1">Candidate</label>
                  <p className="text-md font-black text-slate-800 uppercase">{userData.fullName}</p>
                </div>
                <div>
                  <label className="text-[8px] font-bold text-slate-400 uppercase block mb-1">Modules</label>
                  <p className="text-[10px] font-bold text-slate-600 uppercase">{activeSubjects.map(s=>s.name).join(', ')}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="text-[8px] font-bold text-slate-400 uppercase block mb-1">Exam Date</label>
                  <p className="text-[10px] font-bold text-slate-600 uppercase">{userData.examDate ? formatDate(new Date(userData.examDate)) : 'Not set'}</p>
                </div>
                <div>
                  <label className="text-[8px] font-bold text-slate-400 uppercase block mb-1">Exam Time</label>
                  <p className="text-[10px] font-bold text-slate-600 uppercase">{userData.examTime ?? 'Not set'}</p>
                </div>
              </div>
              <div className="bg-slate-50 p-4 text-center border border-slate-200">
                <p className="text-[9px] font-bold text-slate-500 uppercase italic">"Valid for 90 days from generation date."</p>
              </div>
            </div>

            {/* DOCUMENT AREA: PAYMENT RECEIPT */}
            <div ref={receiptRef} className="prep-card p-10 border-2 border-slate-200 shadow-sm relative">
              <div className="flex justify-between items-start mb-10">
                <h2 className="text-xl font-black text-slate-900 uppercase italic">Payment Receipt</h2>
                <span className="bg-emerald-100 text-emerald-700 px-3 py-1 text-[8px] font-black uppercase rounded-full">Paid</span>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between text-xs font-medium border-b border-slate-100 pb-2">
                  <span className="text-slate-400 uppercase">Transaction ID</span>
                  <span className="mono font-bold">TXN-{Math.random().toString(36).substring(7).toUpperCase()}</span>
                </div>
                <div className="flex justify-between text-xs font-medium border-b border-slate-100 pb-2">
                  <span className="text-slate-400 uppercase">Payment Method</span>
                  <span>Integrated Gateway (Mock)</span>
                </div>
                <div className="flex justify-between text-lg font-black pt-4">
                  <span className="text-slate-900 uppercase">Total Amount</span>
                  <span className="text-slate-900">${totalAmount}.00</span>
                </div>
              </div>
              <p className="mt-8 text-[8px] text-slate-300 font-bold uppercase tracking-widest text-center">System Generated Digital Invoice</p>
            </div>

            {/* ACTION BUTTONS */}
            <div className="flex flex-col sm:flex-row gap-4 no-print justify-center">
              <button disabled={isGeneratingPDF} onClick={downloadAllDocuments} 
                className={`bg-[#0f172a] text-white px-10 py-5 font-bold uppercase tracking-widest text-xs shadow-xl flex items-center gap-3 ${isGeneratingPDF ? 'opacity-50' : ''}`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                {isGeneratingPDF ? 'Generating Bundle...' : 'Download All as PDF'}
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="py-10 text-center no-print bg-[#0f172a] border-t border-slate-800 text-slate-500">
         <div className="max-w-4xl mx-auto px-6">
           <p className="text-[9px] font-black uppercase tracking-[0.4em] mb-4 text-slate-400">Preparation Support Hub</p>
           <p className="text-[8px] font-bold text-slate-700">© 2024 CSCA PREP GROUP</p>
         </div>
      </footer>
    </div>
  );
};

export default App;
