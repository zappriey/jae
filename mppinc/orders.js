/* MPP Inc – student pages of the order system: Request a Quote (#/quote/<product>) and Track my order (#/track, #/track/<ref>/<token>).
   Loaded before app.js; app.js calls window.MPP_EXT(helpers) and adds these pages. */
(function () {
  'use strict';
  var O = window.MPP_ORDERS, CFG = window.MPP_CONFIG || {};
  var RECENT_KEY = 'mppinc-my-orders';

  var UI = {
    en: {
      quoteTitle: 'Request a Quote', quoteSub: 'Tell us what your club or programme wants to produce under the UPSI name. MPP Inc reviews your request and sends you a quotation – no account needed.',
      trackTitle: 'Track my order', trackSub: 'See where your order is, view your quotation and invoice, and upload payment receipts.', trackOrder: 'Track my order',
      qs1: 'Request', qs1d: 'Download and fill in the Business Order Form, then send it with your design', qs2: 'MPP review', qs2d: 'We check it can be produced under the UPSI name', qs3: 'Quotation', qs3d: 'Accept it to continue, or decline to cancel',
      qs4: 'Invoice and payment', qs4d: 'Pay in full or a 50% deposit', qs5: 'Production', qs5d: 'Collect your order confirmation at the office',
      secYou: 'Your details', secWhat: 'What you want to produce', secDesign: 'Design and payment',
      fName: 'Full name', fMatric: 'Matric or staff number', fPhone: 'Phone number', fEmail: 'Email', fEmailHint: 'Updates and your private tracking link are sent here.',
      fOrg: 'Club, faculty or organisation', fPosition: 'Your position', optional: 'optional', fProduct: 'Product', fProductHint: 'Chosen from the Catalogue. You can change it here.', other: 'Other (describe it in the notes)', choose: 'Choose…', changeInCat: 'See the Catalogue',
      fQty: 'Quantity (pieces)', fQtyHint: 'Total number of pieces.', fBudget: 'Budget (RM)', fBudgetHint: 'Your total budget, so we can suggest options that fit.', fNeeded: 'Needed by', fNeededHint: 'Allow at least 1 month for production.',
      fPurpose: 'Event or purpose', fSizes: 'Size breakdown', fSizesPh: 'e.g. S 10, M 20, L 20, XL 10', fDesign: 'Design files', fDesignHint: 'Front and back design showing exactly how the UPSI name or logo will appear. PDF, JPG or PNG, up to {n} MB each, {m} files at most.',
      bofTitle: 'Business Order Form', bofDownload: 'Business Order Form (PDF)', bofShort: 'Download form (PDF)', bofHint: 'The form you downloaded in step 1, filled in and signed. PDF, JPG or PNG, up to {n} MB.', bofMissing: "Don't have it yet?", bofGet: 'Download the form', bofAsk: 'Ask MPP Inc for the Business Order Form: {email}', required: 'Required', errBof: 'Attach your filled-in Business Order Form.', bofAttached: 'Business Order Form attached',
      addFile: 'Add file', chooseFile: 'Choose file', dropHere: 'or drag files here', remove: 'Remove', fPlan: 'How do you plan to pay?', fPlanHint: 'You can still change this when you accept the quotation.',
      planFull: 'Full payment', planFullD: 'Pay the whole amount after the invoice', planDep: '50% deposit', planDepD: 'Pay half first, the balance before collection',
      fNotes: 'Anything else we should know?', fDeclare: 'I confirm this production is for the purpose above and that the UPSI name or logo will only be used as approved by MPP Inc.',
      fConsent: 'I agree that MPP Inc may use my details to process this request, in line with the Personal Data Protection Act 2010.', submitReq: 'Submit request', sending: 'Sending…',
      afterTitle: 'AFTER YOU SUBMIT', afterBig: 'You get a reference number and a private tracking link by email.', afterSmall: 'MPP Inc reviews your request {review}, then sends your quotation to the same link.',
      checkPrices: 'Check prices first', checkPricesSub: 'See the price list, collar styles, fabrics and size charts in the Catalogue.', openCat: 'Open Catalogue', already: 'Already sent a request?', alreadySub: 'Use your reference number and email to see where your order is.',
      errRequired: 'Fill in this field.', errEmail: 'Enter a valid email, like name@example.com.', errPhone: 'Enter a valid phone number, like 012-345 6789.', errQty: 'Enter a whole number of pieces, like 60.',
      errBudget: 'Enter your budget, like 1500.00.', errDate: 'Choose a date from today onwards.', errDesign: 'Attach at least one design file.', errFileType: 'Use a PDF, JPG or PNG file.', errFileSize: 'This file is larger than {n} MB.',
      errTooMany: 'You can attach up to {m} files.', errTick: 'Tick this box to continue.', errSummary: 'Check the highlighted fields and try again.', errNotSetup: "Online ordering isn't switched on yet. Please contact MPP Inc at {email}.",
      errNetwork: "That didn't go through. Check your connection and try again.", errServer: "That didn't go through: {msg}",
      doneTitle: 'Request sent', doneSub: 'Thank you. MPP Inc will review your request {review}.', refLabel: 'Your reference number', refHint: 'We also emailed you a private link to your order page. Keep it to check your order later.',
      openOrder: 'Open my order page', backCat: 'Back to Catalogue',
      lookTitle: 'Find your order', lookSub: 'Enter the reference number from your email and the email you used.', fRef: 'Reference number', fRefPh: 'ORD-2612-014', find: 'Find my order', finding: 'Finding…',
      recent: 'Your recent orders on this device', noOrder: 'Want to order something?', noOrderSub: 'Choose a product in the Catalogue and request a quote.',
      loading: 'Loading your order…', errLoad: "We couldn't open this order.", tryAgain: 'Try again', orderNo: 'ORDER', actionNeeded: 'Your action needed',
      underReview: 'Your request is being reviewed', underReviewSub: 'MPP Inc checks that it can be produced under the UPSI name, then prepares your quotation – {review}. We email you when it is ready.',
      approved: 'Approved – your quotation is being prepared', approvedSub: 'Your request is approved for production under the UPSI name. We email you as soon as your quotation is ready.',
      rejected: 'Your request was not approved', reason: 'Reason', newRequest: 'Send a new request',
      quoteReady: 'Your quotation is ready', quoteReadySub: "Review the PDF, then accept it to receive your invoice. If you decline, this request is cancelled and you'll need to send a new request from the Catalogue.",
      validUntil: 'Valid until {d}', quotation: 'Quotation', total: 'Total', perPiece: 'Per piece', viewPdf: 'View PDF', opening: 'Opening…', accept: 'Accept quotation', decline: 'Decline',
      acceptTitle: 'Accept your quotation', acceptSub: 'Choose how you will pay, then confirm. MPP Inc will upload your invoice next.', payHow: "Choose how you'll pay",
      fullD: 'One payment after the invoice. Production starts once it is verified.', depD: 'Pay RM {half} now. The balance of RM {half} stays pending until you pay it, before collection.',
      typeName: 'Type your full name to confirm', typeNameHint: 'This is recorded as your acceptance, with the date and time.', acceptTick: 'I accept quotation {no} and the MPP Inc Terms & Conditions.',
      acceptBtn: 'Accept and request invoice', back: 'Back', declineInstead: 'Decline this quotation instead',
      decTitle: 'Decline and cancel this request?', decBody: "Declining quotation {no} cancels order {ref}, including your request details and design files. This can't be undone. To order again, start a new request from the Catalogue.",
      wdTitle: 'Withdraw this request?', wdBody: "Order {ref} will be cancelled. This can't be undone. To order again, start a new request from the Catalogue.",
      whyDecline: 'Why are you declining?', whyHint: "Helps MPP Inc improve. It won't reopen the order.", r1: 'Price too high', r2: 'No longer needed', r3: 'Timeline too long', r4: 'Other',
      keep: 'Keep my quotation', keepReq: 'Keep my request', decBtn: 'Decline and cancel order', wdBtn: 'Withdraw request', withdraw: 'Withdraw this request',
      cancelled: 'This order is cancelled', cancelledSub: 'To order again, send a new request from the Catalogue.', expired: 'Your quotation expired', expiredSub: 'It was not accepted in time, so this order is closed. To order again, send a new request.',
      cancelledMpp: 'MPP Inc cancelled this order',
      waitInvoice: 'Thank you – your invoice is being prepared', waitInvoiceSub: 'You chose: {plan}. MPP Inc will upload your invoice and email you.',
      payInvoice: 'Pay your invoice', invoice: 'Invoice', payNow: 'Pay now', quoteTotal: 'Quotation total', balanceLater: 'Balance before collection', dueBy: 'Due by',
      whereToPay: 'Where to pay', whereToPaySub: 'Pay to the bank account printed on your quotation and invoice. Use {ref} as the payment reference.',
      uploadReceipt: 'Upload your receipt', fAmount: 'Amount paid (RM)', fPaidDate: 'Date paid', fReceipt: 'Payment receipt', submitPay: 'Submit payment',
      errAmount: 'Enter the amount, like 690.00.', errPaid: "Enter a date that isn't in the future.", errReceipt: 'Attach your receipt.',
      payPending: 'Payment submitted – being checked', payPendingSub: "The PIC is checking your payment. We'll email you once it's verified.",
      payRejected: 'Your last receipt could not be verified', payRejectedSub: 'Note from the PIC: {note}. Please upload a clear receipt again.',
      verified: 'Payment verified', depVerified: 'Deposit verified', collectTitle: 'Your production is approved. Please collect your Product Order Confirmation from the MPP Inc office.',
      inProd: 'Your order is in production', readyTitle: 'Your order is ready – please collect it', completedTitle: 'Order collected – thank you!', openMaps: 'Open in Maps', prodBody: 'Your order is being produced. If you haven\'t yet, collect your Product Order Confirmation from the MPP Inc office.', readyBody: 'Your order is ready. Please collect it from the MPP Inc office. Bring your reference number and matric card.', completedBody: 'You collected your order and it is now complete. Thank you for ordering with MPP Inc.', readyRemind: 'We\'ll send you an email reminder until it\'s collected.',
      balPending: 'Balance pending: RM {amt}', balPendingSub: "You paid the 50% deposit. Pay the balance before you collect your order. We'll also remind you by email.", payBalance: 'Pay balance now', hide: 'Hide',
      documents: 'Documents', yourRequest: 'Your request', designAttached: '{n} design file(s) attached', invoiceAfter: 'Your invoice appears here after you accept the quotation.',
      payments: 'Payments', pDeposit: '50% deposit', pFull: 'Full payment', pBalance: 'Balance', psPending: 'Being checked', psVerified: 'Verified', psRejected: 'Not verified',
      details: 'Order details', product: 'Product', quantity: 'Quantity', pieces: '{n} pieces', yourBudget: 'Your budget', neededBy: 'Needed by', purpose: 'Purpose', sizes: 'Sizes', payPlan: 'Payment plan',
      activity: 'Activity', you: 'You', mpp: 'MPP Inc', help: 'Questions about this order?', helpSub: 'Contact the PIC and quote {ref}.', paidSoFar: 'Paid so far', balance: 'Balance',
      sentDone: 'Done', toastAccepted: 'Quotation accepted. We will email you when your invoice is ready.', toastPaid: 'Receipt sent. The PIC will verify it soon.', toastCancelled: 'Your order has been cancelled.'
    },
    ms: {
      quoteTitle: 'Mohon Sebut Harga', quoteSub: 'Beritahu kami apa yang ingin dihasilkan oleh kelab atau program anda atas nama UPSI. MPP Inc akan menyemak permohonan anda dan menghantar sebut harga – tiada akaun diperlukan.',
      trackTitle: 'Semak tempahan saya', trackSub: 'Lihat status tempahan, sebut harga dan invois anda, serta muat naik resit pembayaran.', trackOrder: 'Semak tempahan saya',
      qs1: 'Permohonan', qs1d: 'Muat turun dan isi Borang Pesanan Perniagaan, kemudian hantar bersama reka bentuk anda', qs2: 'Semakan MPP', qs2d: 'Kami pastikan ia boleh dihasilkan atas nama UPSI', qs3: 'Sebut harga', qs3d: 'Terima untuk teruskan, atau tolak untuk membatalkan',
      qs4: 'Invois dan bayaran', qs4d: 'Bayar penuh atau deposit 50%', qs5: 'Penghasilan', qs5d: 'Ambil pengesahan tempahan di pejabat',
      secYou: 'Butiran anda', secWhat: 'Apa yang ingin dihasilkan', secDesign: 'Reka bentuk dan bayaran',
      fName: 'Nama penuh', fMatric: 'Nombor matrik atau staf', fPhone: 'Nombor telefon', fEmail: 'Emel', fEmailHint: 'Makluman dan pautan semakan peribadi anda dihantar ke sini.',
      fOrg: 'Kelab, fakulti atau organisasi', fPosition: 'Jawatan anda', optional: 'pilihan', fProduct: 'Produk', fProductHint: 'Dipilih dari Katalog. Anda boleh menukarnya di sini.', other: 'Lain-lain (terangkan dalam catatan)', choose: 'Pilih…', changeInCat: 'Lihat Katalog',
      fQty: 'Kuantiti (helai)', fQtyHint: 'Jumlah keseluruhan helai.', fBudget: 'Bajet (RM)', fBudgetHint: 'Jumlah bajet anda, supaya kami boleh mencadangkan pilihan yang sesuai.', fNeeded: 'Diperlukan pada', fNeededHint: 'Peruntukkan sekurang-kurangnya 1 bulan untuk penghasilan.',
      fPurpose: 'Acara atau tujuan', fSizes: 'Pecahan saiz', fSizesPh: 'cth. S 10, M 20, L 20, XL 10', fDesign: 'Fail reka bentuk', fDesignHint: 'Reka bentuk depan dan belakang yang menunjukkan cara nama atau logo UPSI digunakan. PDF, JPG atau PNG, maksimum {n} MB setiap satu, paling banyak {m} fail.',
      bofTitle: 'Borang Pesanan Perniagaan', bofDownload: 'Borang Pesanan Perniagaan (PDF)', bofShort: 'Muat turun borang (PDF)', bofHint: 'Borang yang dimuat turun dalam langkah 1, telah diisi dan ditandatangani. PDF, JPG atau PNG, maksimum {n} MB.', bofMissing: 'Belum ada borang?', bofGet: 'Muat turun borang', bofAsk: 'Dapatkan Borang Pesanan Perniagaan daripada MPP Inc: {email}', required: 'Wajib', errBof: 'Lampirkan Borang Pesanan Perniagaan yang telah diisi.', bofAttached: 'Borang Pesanan Perniagaan dilampirkan',
      addFile: 'Tambah fail', chooseFile: 'Pilih fail', dropHere: 'atau seret fail ke sini', remove: 'Buang', fPlan: 'Bagaimana anda bercadang membayar?', fPlanHint: 'Anda masih boleh menukarnya semasa menerima sebut harga.',
      planFull: 'Bayaran penuh', planFullD: 'Bayar jumlah penuh selepas invois', planDep: 'Deposit 50%', planDepD: 'Bayar separuh dahulu, baki sebelum pengambilan',
      fNotes: 'Ada perkara lain yang perlu kami tahu?', fDeclare: 'Saya mengesahkan penghasilan ini adalah untuk tujuan di atas dan nama atau logo UPSI hanya akan digunakan seperti yang diluluskan oleh MPP Inc.',
      fConsent: 'Saya bersetuju MPP Inc menggunakan butiran saya untuk memproses permohonan ini, selaras dengan Akta Perlindungan Data Peribadi 2010.', submitReq: 'Hantar permohonan', sending: 'Menghantar…',
      afterTitle: 'SELEPAS MENGHANTAR', afterBig: 'Anda akan menerima nombor rujukan dan pautan semakan peribadi melalui emel.', afterSmall: 'MPP Inc menyemak permohonan anda {review}, kemudian menghantar sebut harga ke pautan yang sama.',
      checkPrices: 'Semak harga dahulu', checkPricesSub: 'Lihat senarai harga, jenis kolar, fabrik dan carta saiz dalam Katalog.', openCat: 'Buka Katalog', already: 'Sudah menghantar permohonan?', alreadySub: 'Gunakan nombor rujukan dan emel anda untuk menyemak status tempahan.',
      errRequired: 'Sila isi ruangan ini.', errEmail: 'Masukkan emel yang sah, contohnya nama@contoh.com.', errPhone: 'Masukkan nombor telefon yang sah, contohnya 012-345 6789.', errQty: 'Masukkan bilangan helai, contohnya 60.',
      errBudget: 'Masukkan bajet anda, contohnya 1500.00.', errDate: 'Pilih tarikh mulai hari ini.', errDesign: 'Lampirkan sekurang-kurangnya satu fail reka bentuk.', errFileType: 'Gunakan fail PDF, JPG atau PNG.', errFileSize: 'Fail ini melebihi {n} MB.',
      errTooMany: 'Anda boleh melampirkan sehingga {m} fail.', errTick: 'Tandakan kotak ini untuk meneruskan.', errSummary: 'Semak ruangan yang ditandakan dan cuba lagi.', errNotSetup: 'Tempahan dalam talian belum diaktifkan. Sila hubungi MPP Inc di {email}.',
      errNetwork: 'Tidak berjaya dihantar. Semak sambungan internet dan cuba lagi.', errServer: 'Tidak berjaya: {msg}',
      doneTitle: 'Permohonan dihantar', doneSub: 'Terima kasih. MPP Inc akan menyemak permohonan anda {review}.', refLabel: 'Nombor rujukan anda', refHint: 'Kami juga telah menghantar pautan peribadi ke halaman tempahan anda melalui emel. Simpan untuk menyemak tempahan kemudian.',
      openOrder: 'Buka halaman tempahan saya', backCat: 'Kembali ke Katalog',
      lookTitle: 'Cari tempahan anda', lookSub: 'Masukkan nombor rujukan daripada emel anda dan emel yang digunakan.', fRef: 'Nombor rujukan', fRefPh: 'ORD-2612-014', find: 'Cari tempahan', finding: 'Mencari…',
      recent: 'Tempahan terkini anda pada peranti ini', noOrder: 'Ingin membuat tempahan?', noOrderSub: 'Pilih produk dalam Katalog dan mohon sebut harga.',
      loading: 'Memuatkan tempahan anda…', errLoad: 'Tempahan ini tidak dapat dibuka.', tryAgain: 'Cuba lagi', orderNo: 'TEMPAHAN', actionNeeded: 'Tindakan anda diperlukan',
      underReview: 'Permohonan anda sedang disemak', underReviewSub: 'MPP Inc memastikan ia boleh dihasilkan atas nama UPSI, kemudian menyediakan sebut harga – {review}. Kami akan menghantar emel apabila sedia.',
      approved: 'Diluluskan – sebut harga sedang disediakan', approvedSub: 'Permohonan anda diluluskan untuk penghasilan atas nama UPSI. Kami akan menghantar emel sebaik sahaja sebut harga sedia.',
      rejected: 'Permohonan anda tidak diluluskan', reason: 'Sebab', newRequest: 'Hantar permohonan baharu',
      quoteReady: 'Sebut harga anda telah sedia', quoteReadySub: 'Semak PDF, kemudian terima untuk mendapatkan invois. Jika anda menolak, permohonan ini dibatalkan dan anda perlu menghantar permohonan baharu melalui Katalog.',
      validUntil: 'Sah sehingga {d}', quotation: 'Sebut harga', total: 'Jumlah', perPiece: 'Sehelai', viewPdf: 'Lihat PDF', opening: 'Membuka…', accept: 'Terima sebut harga', decline: 'Tolak',
      acceptTitle: 'Terima sebut harga anda', acceptSub: 'Pilih cara bayaran, kemudian sahkan. MPP Inc akan memuat naik invois anda seterusnya.', payHow: 'Pilih cara bayaran',
      fullD: 'Satu bayaran selepas invois. Penghasilan bermula setelah disahkan.', depD: 'Bayar RM {half} sekarang. Baki RM {half} perlu dijelaskan sebelum pengambilan.',
      typeName: 'Taip nama penuh anda untuk mengesahkan', typeNameHint: 'Ini direkodkan sebagai penerimaan anda, berserta tarikh dan masa.', acceptTick: 'Saya menerima sebut harga {no} serta Terma & Syarat MPP Inc.',
      acceptBtn: 'Terima dan minta invois', back: 'Kembali', declineInstead: 'Tolak sebut harga ini',
      decTitle: 'Tolak dan batalkan permohonan ini?', decBody: 'Menolak sebut harga {no} akan membatalkan tempahan {ref}, termasuk butiran permohonan dan fail reka bentuk. Tindakan ini tidak boleh diundur. Untuk menempah semula, hantar permohonan baharu melalui Katalog.',
      wdTitle: 'Tarik balik permohonan ini?', wdBody: 'Tempahan {ref} akan dibatalkan. Tindakan ini tidak boleh diundur. Untuk menempah semula, hantar permohonan baharu melalui Katalog.',
      whyDecline: 'Mengapa anda menolak?', whyHint: 'Membantu MPP Inc menambah baik. Ia tidak membuka semula tempahan.', r1: 'Harga terlalu tinggi', r2: 'Tidak diperlukan lagi', r3: 'Tempoh terlalu lama', r4: 'Lain-lain',
      keep: 'Simpan sebut harga', keepReq: 'Simpan permohonan', decBtn: 'Tolak dan batalkan tempahan', wdBtn: 'Tarik balik permohonan', withdraw: 'Tarik balik permohonan ini',
      cancelled: 'Tempahan ini telah dibatalkan', cancelledSub: 'Untuk menempah semula, hantar permohonan baharu melalui Katalog.', expired: 'Sebut harga anda telah tamat tempoh', expiredSub: 'Ia tidak diterima dalam tempoh yang ditetapkan, maka tempahan ini ditutup. Untuk menempah semula, hantar permohonan baharu.',
      cancelledMpp: 'MPP Inc telah membatalkan tempahan ini',
      waitInvoice: 'Terima kasih – invois anda sedang disediakan', waitInvoiceSub: 'Pilihan anda: {plan}. MPP Inc akan memuat naik invois dan menghantar emel kepada anda.',
      payInvoice: 'Bayar invois anda', invoice: 'Invois', payNow: 'Bayar sekarang', quoteTotal: 'Jumlah sebut harga', balanceLater: 'Baki sebelum pengambilan', dueBy: 'Tarikh akhir',
      whereToPay: 'Ke mana perlu bayar', whereToPaySub: 'Bayar ke akaun bank yang tertera pada sebut harga dan invois anda. Gunakan {ref} sebagai rujukan pembayaran.',
      uploadReceipt: 'Muat naik resit anda', fAmount: 'Jumlah dibayar (RM)', fPaidDate: 'Tarikh bayaran', fReceipt: 'Resit pembayaran', submitPay: 'Hantar bayaran',
      errAmount: 'Masukkan jumlah, contohnya 690.00.', errPaid: 'Masukkan tarikh yang tidak melebihi hari ini.', errReceipt: 'Lampirkan resit anda.',
      payPending: 'Bayaran dihantar – sedang disemak', payPendingSub: 'PIC sedang menyemak bayaran anda. Kami akan menghantar emel setelah disahkan.',
      payRejected: 'Resit terakhir anda tidak dapat disahkan', payRejectedSub: 'Catatan PIC: {note}. Sila muat naik resit yang jelas sekali lagi.',
      verified: 'Bayaran disahkan', depVerified: 'Deposit disahkan', collectTitle: 'Penghasilan anda telah diluluskan. Sila ambil Borang Pengesahan Produk Tempahan di pejabat MPP Inc.',
      inProd: 'Tempahan anda dalam penghasilan', readyTitle: 'Tempahan anda telah siap – sila ambil', completedTitle: 'Tempahan telah diambil – terima kasih!', openMaps: 'Buka dalam Maps', prodBody: 'Tempahan anda sedang dihasilkan. Jika belum, sila ambil Borang Pengesahan Produk Tempahan di pejabat MPP Inc.', readyBody: 'Tempahan anda telah siap. Sila ambil di pejabat MPP Inc. Bawa nombor rujukan dan kad matrik anda.', completedBody: 'Anda telah mengambil tempahan dan ia kini selesai. Terima kasih kerana menempah dengan MPP Inc.', readyRemind: 'Kami akan menghantar peringatan melalui emel sehingga tempahan diambil.',
      balPending: 'Baki belum dibayar: RM {amt}', balPendingSub: 'Anda telah membayar deposit 50%. Jelaskan baki sebelum mengambil tempahan. Kami juga akan mengingatkan anda melalui emel.', payBalance: 'Bayar baki sekarang', hide: 'Sembunyi',
      documents: 'Dokumen', yourRequest: 'Permohonan anda', designAttached: '{n} fail reka bentuk dilampirkan', invoiceAfter: 'Invois anda akan dipaparkan di sini selepas anda menerima sebut harga.',
      payments: 'Bayaran', pDeposit: 'Deposit 50%', pFull: 'Bayaran penuh', pBalance: 'Baki', psPending: 'Sedang disemak', psVerified: 'Disahkan', psRejected: 'Tidak disahkan',
      details: 'Butiran tempahan', product: 'Produk', quantity: 'Kuantiti', pieces: '{n} helai', yourBudget: 'Bajet anda', neededBy: 'Diperlukan pada', purpose: 'Tujuan', sizes: 'Saiz', payPlan: 'Pelan bayaran',
      activity: 'Aktiviti', you: 'Anda', mpp: 'MPP Inc', help: 'Ada pertanyaan tentang tempahan ini?', helpSub: 'Hubungi PIC dan nyatakan {ref}.', paidSoFar: 'Telah dibayar', balance: 'Baki',
      sentDone: 'Selesai', toastAccepted: 'Sebut harga diterima. Kami akan menghantar emel apabila invois anda sedia.', toastPaid: 'Resit dihantar. PIC akan mengesahkannya tidak lama lagi.', toastCancelled: 'Tempahan anda telah dibatalkan.'
    }
  };

  window.MPP_EXT = function (H) {
    var esc = H.esc, L = H.L, ic = H.ic, I = H.I, href = H.href;
    function Lf(k, m) { var s = L(k); Object.keys(m || {}).forEach(function (x) { s = s.split('{' + x + '}').join(m[x]); }); return s; }
    var MAXMB = CFG.MAX_FILE_MB || 5, MAXFILES = 3;
    var settings = null;
    function loadSettings() {
      if (settings || !O.apiUrl()) return;
      settings = {};
      O.api('settings').then(function (out) { settings = out.settings || {}; if (H.route().page === 'quote') H.render(true); }).catch(function () { settings = {}; });
    }
    function review() { var s = settings || {}; return (H.S.lang === 'ms' ? s.reviewTime_ms : s.reviewTime_en) || (H.S.lang === 'ms' ? 'dalam tempoh seminggu' : 'within a week'); }
    function errMsg(err) {
      if (err && !err.server && !err.notSetup && window.console) console.warn('MPP order system:', err);
      if (err && err.notSetup) return Lf('errNotSetup', { email: H.T('contact.email') });
      if (err && err.server) return Lf('errServer', { msg: err.message });
      return L('errNetwork');
    }
    function recent() { try { return JSON.parse(H.store(RECENT_KEY) || '[]'); } catch (e) { return []; } }
    function remember(o) {
      var list = recent().filter(function (x) { return x.ref !== o.ref; });
      list.unshift({ ref: o.ref, token: o.token, product: o.product || '', qty: o.qty || '' });
      H.store(RECENT_KEY, JSON.stringify(list.slice(0, 6)));
    }
    function trackHref(ref, token) { return '#/track/' + encodeURIComponent(ref) + '/' + encodeURIComponent(token); }

    /* ---------------------------------------------------------------- form helpers */
    function field(F, name, labelKey, control, opts) {
      opts = opts || {};
      var e = F.err[name];
      return '<div class="field' + (opts.wide ? ' wide' : '') + '"><label for="of-' + name + '">' + esc(L(labelKey)) + (opts.optional ? ' <span class="opt">(' + esc(L('optional')) + ')</span>' : '') + '</label>' +
        (opts.hint ? '<span class="hint" id="of-' + name + '-hint">' + esc(opts.hintText || L(opts.hint)) + '</span>' : '') + control +
        '<span class="err" id="of-' + name + '-err" role="alert"' + (e ? '' : ' hidden') + '>' + esc(e || '') + '</span></div>';
    }
    function inp(F, form, name, type, attrs) {
      var e = F.err[name], v = F.v[name] == null ? '' : F.v[name];
      return '<input id="of-' + name + '" data-of="' + form + ':' + name + '" type="' + type + '" value="' + esc(v) + '"' + (attrs || '') +
        ' aria-describedby="of-' + name + '-err of-' + name + '-hint"' + (e ? ' aria-invalid="true"' : '') + '>';
    }
    function check(F, form, name, labelKey, map) {
      var e = F.err[name];
      return '<div class="field wide"><label class="check"><input type="checkbox" id="of-' + name + '" data-of="' + form + ':' + name + '"' + (F.v[name] ? ' checked' : '') + ' aria-describedby="of-' + name + '-err"' + (e ? ' aria-invalid="true"' : '') + '><span>' + esc(map ? Lf(labelKey, map) : L(labelKey)) + '</span></label>' +
        '<span class="err" id="of-' + name + '-err" role="alert"' + (e ? '' : ' hidden') + '>' + esc(e || '') + '</span></div>';
    }
    function planOpts(F, form, name, rowsData) {
      return '<div class="plan-opts" role="radiogroup" aria-label="' + esc(L('fPlan')) + '">' + rowsData.map(function (r) {
        return '<label class="plan-opt"><input type="radio" name="' + form + name + '" data-of="' + form + ':' + name + '" value="' + r[0] + '"' + (F.v[name] === r[0] ? ' checked' : '') + '><span class="t"><strong>' + esc(r[1]) + '</strong><small>' + esc(r[2]) + '</small></span>' + (r[3] ? '<strong class="amt">' + esc(r[3]) + '</strong>' : '') + '</label>';
      }).join('') + '</div>';
    }
    function filesBox(F, form, key, multiple, pdfOnly) {
      var list = F.files[key] || [], e = F.err[key];
      var chips = list.map(function (f, i) { return '<div class="file-chip">' + ic(I.doc, 22, '#0E3A5C') + '<span class="fn"><strong>' + esc(f.name) + '</strong><small>' + O.kb(f.size) + '</small></span><button type="button" class="btn btn-line btn-sm" data-oact="rmfile" data-form="' + form + '" data-key="' + key + '" data-i="' + i + '">' + esc(L('remove')) + '</button></div>'; }).join('');
      var canAdd = multiple ? list.length < MAXFILES : !list.length;
      var accept = pdfOnly ? '.pdf,application/pdf' : '.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png';
      return chips + (canAdd ? '<div class="drop" data-odrop="' + form + ':' + key + '">' + ic(I.up2, 24, '#0E7FA3') + '<label class="btn btn-line btn-sm" for="of-' + key + '">' + esc(L(list.length ? 'addFile' : 'chooseFile')) + '</label><span>' + esc(L('dropHere')) + '</span>' +
        '<input class="sr-only" id="of-' + key + '" type="file" data-ofile="' + form + ':' + key + '"' + (multiple ? ' multiple' : '') + ' accept="' + accept + '" aria-describedby="of-' + key + '-err of-' + key + '-hint"' + (e ? ' aria-invalid="true"' : '') + '></div>' : '') +
        '<span class="err" id="of-' + key + '-err" role="alert"' + (e ? '' : ' hidden') + '>' + esc(e || '') + '</span>';
    }
    function alertBox(F) { return F.status === 'error' ? '<div class="form-alert" role="alert" tabindex="-1" id="of-alert">' + ic(I.info, 20, '#B3261E') + '<span>' + esc(F.msg) + '</span></div>' : ''; }
    function submitBtn(F, labelKey, cls) { var s = F.status === 'sending'; return '<button type="submit" class="btn ' + (cls || 'btn-red') + ' submit"' + (s ? ' aria-busy="true" disabled' : '') + '>' + (s ? '<span class="spin" aria-hidden="true"></span>' + esc(L('sending')) : esc(L(labelKey))) + '</button>'; }
    function focusFirstError() { var a = document.querySelector('[aria-invalid="true"]') || document.getElementById('of-alert'); if (a) a.focus(); }
    function newForm(v) { return { v: v || {}, files: {}, err: {}, status: 'idle', msg: '' }; }
    var FORMS = {};
    function form(name) { return FORMS[name] || (FORMS[name] = newForm()); }

    /* ---------------------------------------------------------------- Request a Quote */
    function bofLink() {
      if (settings && settings.bofAvailable) return { api: true };
      var row = H.rows('Documents').filter(function (x) { return x.key === 'bof' || /business order/i.test(x.title_en || ''); })[0];
      return H.pdf((row && String(row.drive_link || '').trim()) || CFG.BUSINESS_ORDER_FORM_URL || '');
    }
    function bofButton() {
      var l = bofLink();
      if (!l) return '<span class="hint bof-ask">' + esc(Lf('bofAsk', { email: H.T('contact.email') })) + '</span>';
      if (l.api) return '<button type="button" class="btn btn-navy btn-sm bof-btn" data-oact="bof">' + ic('M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3', 16) + esc(L('bofShort')) + '</button>';
      return '<a class="btn btn-navy btn-sm bof-btn" href="' + esc(l.view) + '" target="_blank" rel="noopener">' + ic('M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3', 16) + esc(L('bofShort')) + '</a>';
    }
    function products() { return H.rows('Products'); }
    function productImage(name) { var p = products().filter(function (x) { return x.name_en === name; })[0]; return p ? H.img(p.image, 400) : ''; }
    function pageQuote() {
      loadSettings();
      var F = form('quote');
      var r = H.route();
      if (!F.v.product && r.sect) F.v.product = decodeURIComponent(r.sect);
      if (!F.v.planPref) F.v.planPref = 'full';
      var head = H.banner('quoteTitle', 'quoteSub', [], 'quote');
      if (F.status === 'done') {
        return head + '<section><div class="wrap sect tight" style="max-width:820px"><div class="card done" role="status"><span class="tick">' + ic('M20 6L9 17l-5-5', 34, '#fff') + '</span><h2>' + esc(L('doneTitle')) + '</h2><p>' + esc(Lf('doneSub', { review: review() })) + '</p>' +
          '<div class="ref"><span>' + esc(L('refLabel')) + '</span><strong>' + esc(F.ref) + '</strong><small>' + esc(L('refHint')) + '</small></div>' +
          '<div class="actions"><a class="btn btn-red" href="' + trackHref(F.ref, F.token) + '">' + esc(L('openOrder')) + '</a><a class="btn btn-line" href="' + href('catalogue') + '">' + esc(L('backCat')) + '</a></div></div></div></section>';
      }
      var steps = '<ol class="pay-steps five">' + [1, 2, 3, 4, 5].map(function (n, i) { return '<li class="card' + (i === 0 ? ' on' : '') + '"><span class="num">' + n + '</span><span class="stack" style="gap:8px"><span><strong>' + esc(L('qs' + n)) + '</strong><small>' + esc(L('qs' + n + 'd')) + '</small></span>' + (i === 0 ? bofButton() : '') + '</span></li>'; }).join('') + '</ol>';
      var names = products().map(function (p) { return p.name_en; });
      var opts = [['', L('choose')]].concat(products().map(function (p) { return [p.name_en, H.f(p, 'name')]; })).concat([['Other', L('other')]]);
      if (F.v.product && names.indexOf(F.v.product) < 0 && F.v.product !== 'Other') opts.push([F.v.product, F.v.product]);
      var pimg = productImage(F.v.product);
      var prodCtl = '<div class="prod-pick">' + (pimg ? '<img src="' + esc(pimg) + '" alt="">' : '<span class="icon-tile">' + ic(I.doc, 22) + '</span>') +
        '<select id="of-product" data-of="quote:product" aria-describedby="of-product-err of-product-hint"' + (F.err.product ? ' aria-invalid="true"' : '') + '>' +
        opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === (F.v.product || '') ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>' +
        '<a href="' + href('catalogue', 'products') + '">' + esc(L('changeInCat')) + '</a></div>';
      var html = head + '<section><div class="wrap sect tight stack" style="gap:28px">' + steps + '<div class="pay-grid"><form id="quoteform" data-oform="quote" class="card pay-form" novalidate>' + alertBox(F) +
        '<fieldset><legend><span class="lnum">1</span>' + esc(L('secYou')) + '</legend><div class="fields">' +
          field(F, 'name', 'fName', inp(F, 'quote', 'name', 'text', ' autocomplete="name" required')) +
          field(F, 'matric', 'fMatric', inp(F, 'quote', 'matric', 'text', ' autocomplete="off" required')) +
          field(F, 'phone', 'fPhone', inp(F, 'quote', 'phone', 'tel', ' autocomplete="tel" placeholder="012-345 6789" required')) +
          field(F, 'email', 'fEmail', inp(F, 'quote', 'email', 'email', ' autocomplete="email" placeholder="name@example.com" required'), { hint: 'fEmailHint' }) +
          field(F, 'org', 'fOrg', inp(F, 'quote', 'org', 'text', ' autocomplete="organization" required')) +
          field(F, 'position', 'fPosition', inp(F, 'quote', 'position', 'text', ''), { optional: true }) +
        '</div></fieldset>' +
        '<fieldset><legend><span class="lnum">2</span>' + esc(L('secWhat')) + '</legend><div class="fields">' +
          field(F, 'product', 'fProduct', prodCtl, { hint: 'fProductHint', wide: true }) +
          field(F, 'quantity', 'fQty', inp(F, 'quote', 'quantity', 'number', ' inputmode="numeric" min="1" step="1" placeholder="60" required'), { hint: 'fQtyHint' }) +
          field(F, 'budget', 'fBudget', inp(F, 'quote', 'budget', 'number', ' inputmode="decimal" min="1" step="0.01" placeholder="1500.00" required'), { hint: 'fBudgetHint' }) +
          field(F, 'neededBy', 'fNeeded', inp(F, 'quote', 'neededBy', 'date', ' min="' + O.today() + '" required'), { hint: 'fNeededHint' }) +
          field(F, 'purpose', 'fPurpose', inp(F, 'quote', 'purpose', 'text', ' maxlength="300" required')) +
          field(F, 'sizes', 'fSizes', '<textarea id="of-sizes" data-of="quote:sizes" rows="2" maxlength="500" placeholder="' + esc(L('fSizesPh')) + '">' + esc(F.v.sizes || '') + '</textarea>', { optional: true, wide: true }) +
        '</div></fieldset>' +
        '<fieldset><legend><span class="lnum">3</span>' + esc(L('secDesign')) + '</legend><div class="fields">' +
          '<div class="field wide"><div class="up-pair"><div class="up-box"><span class="lbl" id="of-design-lbl">' + esc(L('fDesign')) + '</span><span class="hint" id="of-design-hint">' + esc(Lf('fDesignHint', { n: MAXMB, m: MAXFILES })) + '</span>' + filesBox(F, 'quote', 'design', true) + '</div>' +
          '<div class="up-box"><span class="lbl" id="of-bof-lbl">' + esc(L('bofTitle')) + ' <span class="req">' + esc(L('required')) + '</span></span><span class="hint" id="of-bof-hint">' + esc(Lf('bofHint', { n: MAXMB })) + '</span>' +
          (bofLink() ? (bofLink().api ? '<button type="button" class="linkbtn bof-link" data-oact="bof">' : '<a class="bof-link" href="' + esc(bofLink().view) + '" target="_blank" rel="noopener">') + esc(L('bofMissing')) + ' ' + esc(L('bofGet')) + (bofLink().api ? '</button>' : '</a>') : '') + filesBox(F, 'quote', 'bof', false) + '</div></div></div>' +
          '<div class="field wide"><span class="lbl">' + esc(L('fPlan')) + '</span><span class="hint">' + esc(L('fPlanHint')) + '</span>' + planOpts(F, 'quote', 'planPref', [['full', L('planFull'), L('planFullD')], ['deposit', L('planDep'), L('planDepD')]]) + '</div>' +
          field(F, 'notes', 'fNotes', '<textarea id="of-notes" data-of="quote:notes" rows="3" maxlength="1000">' + esc(F.v.notes || '') + '</textarea>', { optional: true, wide: true }) +
        '</div></fieldset>' +
        '<div class="hp" aria-hidden="true"><label>Website <input type="text" data-of="quote:website" tabindex="-1" autocomplete="off"></label></div>' +
        '<div class="fields" style="border-top:1px solid var(--line);padding-top:20px">' + check(F, 'quote', 'declare', 'fDeclare') + check(F, 'quote', 'consent', 'fConsent') + '</div>' +
        submitBtn(F, 'submitReq') + '</form>' +
        '<aside class="stack" style="gap:16px"><div class="pay-bank"><span class="eyebrow" style="color:var(--sky);font-size:12px">' + esc(L('afterTitle')) + '</span><p style="font:600 17px/1.5 var(--head);color:#fff">' + esc(L('afterBig')) + '</p><p>' + esc(Lf('afterSmall', { review: review() })) + '</p></div>' +
        '<div class="card side-card"><h3>' + esc(L('checkPrices')) + '</h3><p>' + esc(L('checkPricesSub')) + '</p><a href="' + href('catalogue', 'products') + '">' + esc(L('openCat')) + ' →</a></div>' +
        '<div class="card side-card"><h3>' + esc(L('already')) + '</h3><p>' + esc(L('alreadySub')) + '</p><a href="' + href('track') + '">' + esc(L('trackOrder')) + ' →</a></div></aside></div></div></section>';
      return html;
    }
    function validateQuote(F) {
      var v = F.v, e = {};
      function req(k) { if (!String(v[k] || '').trim()) e[k] = L('errRequired'); }
      ['name', 'matric', 'phone', 'email', 'org', 'product', 'quantity', 'budget', 'neededBy', 'purpose'].forEach(req);
      if (!e.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v.email).trim())) e.email = L('errEmail');
      if (!e.phone && !/^\+?[0-9]{9,15}$/.test(String(v.phone).replace(/[\s()-]/g, ''))) e.phone = L('errPhone');
      if (!e.quantity && !/^\d+$/.test(String(v.quantity).trim()) || !e.quantity && parseInt(v.quantity, 10) < 1) e.quantity = L('errQty');
      if (!e.budget && !(parseFloat(v.budget) > 0)) e.budget = L('errBudget');
      if (!e.neededBy && String(v.neededBy) < O.today()) e.neededBy = L('errDate');
      if (!(F.files.design || []).length) e.design = L('errDesign');
      if (!(F.files.bof || []).length) e.bof = L('errBof');
      if (!v.declare) e.declare = L('errTick');
      if (!v.consent) e.consent = L('errTick');
      return e;
    }
    function submitQuote() {
      var F = form('quote');
      F.err = validateQuote(F);
      if (Object.keys(F.err).length) { F.status = 'error'; F.msg = L('errSummary'); H.render(true); focusFirstError(); return; }
      F.status = 'sending'; F.msg = ''; H.render(true);
      Promise.all((F.files.design || []).concat(F.files.bof || []).map(O.readFile)).then(function (all) {
        var v = F.v, bof = all.pop(), files = all;
        return O.api('submit', { name: v.name, matric: v.matric, phone: v.phone, email: v.email, org: v.org, position: v.position || '', product: v.product, quantity: v.quantity,
          budget: v.budget, neededBy: v.neededBy, purpose: v.purpose, sizes: v.sizes || '', planPref: v.planPref, notes: v.notes || '', declare: !!v.declare, consent: !!v.consent,
          website: v.website || '', lang: H.S.lang, files: files, bof: bof });
      }).then(function (out) {
        remember({ ref: out.ref, token: out.token, product: F.v.product, qty: F.v.quantity });
        FORMS.quote = newForm(); FORMS.quote.status = 'done'; FORMS.quote.ref = out.ref; FORMS.quote.token = out.token;
        H.render(false); window.scrollTo(0, 0);
      }).catch(function (err) { F.status = 'error'; F.msg = errMsg(err); H.render(true); focusFirstError(); });
    }

    /* ---------------------------------------------------------------- Track */
    var TR = { key: '', data: null, settings: {}, loading: false, error: '', view: '', modal: '', toast: '', showBal: false };
    function loadOrder(ref, token, keep) {
      TR.key = ref + '/' + token; TR.loading = !keep; TR.error = '';
      if (!keep) { TR.data = null; TR.view = ''; TR.modal = ''; }
      H.render(true);
      O.api('order', { ref: ref, token: token }).then(function (out) {
        if (TR.key !== ref + '/' + token) return;
        TR.data = out.order; TR.settings = out.settings || {}; TR.loading = false;
        remember({ ref: ref, token: token, product: out.order.product, qty: out.order.quantity });
        H.render(true);
      }).catch(function (err) { TR.loading = false; TR.error = errMsg(err); H.render(true); });
    }
    function pageTrack() {
      var p = H.parts(), ref = p[1] ? decodeURIComponent(p[1]) : '', token = p[2] ? decodeURIComponent(p[2]) : '';
      if (!ref || !token) return pageLookup();
      if (TR.key !== ref + '/' + token) { setTimeout(function () { loadOrder(ref, token); }, 0); TR.key = ref + '/' + token; TR.loading = true; TR.data = null; TR.error = ''; TR.view = ''; TR.modal = ''; }
      var head = '<section class="banner"><div class="wrap"><nav aria-label="Breadcrumb"><a href="' + href('home') + '">' + esc(L('home')) + '</a><span aria-hidden="true">/</span><a href="' + href('track') + '">' + esc(L('trackTitle')) + '</a><span aria-hidden="true">/</span><span style="color:#fff">' + esc(ref) + '</span></nav><h1>' + esc(L('trackTitle')) + '</h1><p>' + esc(L('trackSub')) + '</p></div></section>';
      if (TR.loading) return head + '<section><div class="wrap sect tight"><div class="card load-card" role="status"><span class="spin dark" aria-hidden="true"></span>' + esc(L('loading')) + '</div></div></section>';
      if (TR.error || !TR.data) return head + '<section><div class="wrap sect tight" style="max-width:720px"><div class="card load-card stack" role="alert" style="gap:14px;align-items:flex-start"><h2 style="font-size:22px">' + esc(L('errLoad')) + '</h2><p style="color:var(--body)">' + esc(TR.error) + '</p><div class="actions" style="display:flex;gap:10px;flex-wrap:wrap"><button type="button" class="btn btn-navy" data-oact="reload">' + esc(L('tryAgain')) + '</button><a class="btn btn-line" href="' + href('track') + '">' + esc(L('lookTitle')) + '</a></div></div></div></section>';
      return head + orderView(TR.data, ref, token) + modal(TR.data);
    }

    function pageLookup() {
      var F = form('lookup');
      var list = recent();
      return H.banner('trackTitle', 'trackSub', [], 'track') + '<section><div class="wrap sect tight"><div class="pay-grid">' +
        '<form id="lookform" data-oform="lookup" class="card pay-form" novalidate><div class="stack" style="gap:6px"><h2 style="font-size:24px">' + esc(L('lookTitle')) + '</h2><p style="color:var(--muted)">' + esc(L('lookSub')) + '</p></div>' + alertBox(F) +
        '<div class="fields">' + field(F, 'ref', 'fRef', inp(F, 'lookup', 'ref', 'text', ' autocomplete="off" autocapitalize="characters" placeholder="' + esc(L('fRefPh')) + '" required')) +
        field(F, 'email', 'fEmail', inp(F, 'lookup', 'email', 'email', ' autocomplete="email" placeholder="name@example.com" required')) + '</div>' +
        (F.status === 'sending' ? '<button type="submit" class="btn btn-red submit" aria-busy="true" disabled><span class="spin" aria-hidden="true"></span>' + esc(L('finding')) + '</button>' : '<button type="submit" class="btn btn-red submit">' + esc(L('find')) + '</button>') + '</form>' +
        '<aside class="stack" style="gap:16px">' + (list.length ? '<div class="card side-card"><h3>' + esc(L('recent')) + '</h3><ul class="recent">' + list.map(function (o) { return '<li><a href="' + trackHref(o.ref, o.token) + '"><strong>' + esc(o.ref) + '</strong><span>' + esc(o.product + (o.qty ? ' × ' + o.qty : '')) + '</span></a></li>'; }).join('') + '</ul></div>' : '') +
        '<div class="card side-card"><h3>' + esc(L('noOrder')) + '</h3><p>' + esc(L('noOrderSub')) + '</p><a href="' + href('catalogue', 'products') + '">' + esc(L('openCat')) + ' →</a></div></aside></div></div></section>';
    }
    function submitLookup() {
      var F = form('lookup'), v = F.v, e = {};
      if (!String(v.ref || '').trim()) e.ref = L('errRequired');
      if (!String(v.email || '').trim()) e.email = L('errRequired'); else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v.email).trim())) e.email = L('errEmail');
      F.err = e;
      if (Object.keys(e).length) { F.status = 'error'; F.msg = L('errSummary'); H.render(true); focusFirstError(); return; }
      F.status = 'sending'; H.render(true);
      O.api('lookup', { ref: String(v.ref).trim().toUpperCase(), email: String(v.email).trim() }).then(function (out) {
        FORMS.lookup = newForm(); location.hash = trackHref(out.ref, out.token);
      }).catch(function (err) { F.status = 'error'; F.msg = errMsg(err); H.render(true); focusFirstError(); });
    }

    function kv(k, v) { return v === '' || v == null ? '' : '<div class="kv"><span>' + esc(k) + '</span><strong>' + v + '</strong></div>'; }
    function docBtn(which, label) { return '<button type="button" class="btn btn-line btn-sm" data-oact="doc" data-which="' + which + '">' + ic(I.doc, 16) + esc(label || L('viewPdf')) + '</button>'; }
    function lang() { return H.S.lang; }
    function rm(n) { return 'RM ' + O.money(n); }
    function d(s) { return O.fmtDate(s, lang()); }
    function kindLabel(k) { return L({ deposit: 'pDeposit', full: 'pFull', balance: 'pBalance' }[k] || k); }

    function collectBox(o, s, title) {
      return '<section class="notice-ok"><div class="row">' + '<span class="okdot">' + ic('M20 6L9 17l-5-5', 20, '#fff') + '</span><h2>' + esc(title) + '</h2></div>' +
        '<p>' + esc(L(o.status === 'READY' ? 'readyBody' : o.status === 'PRODUCTION' ? 'prodBody' : 'collectTitle')) + '</p><div class="where">' + ic('M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z', 20, '#CC2323') +
        '<span><strong>' + esc(s.collectPoint || '') + '</strong>' + (s.collectHours ? '<br><small>' + esc(s.collectHours) + '</small>' : '') + '</span></div>' +
        (s.mapsLink ? '<a class="btn btn-navy btn-sm" href="' + esc(s.mapsLink) + '" target="_blank" rel="noopener">' + esc(L('openMaps')) + '</a>' : '') + '</section>';
    }
    function payForm(o, due, kind) {
      var F = form('pay-' + o.ref);
      if (F.v.amount == null) F.v.amount = due ? Number(due).toFixed(2) : '';
      if (!F.v.paidDate) F.v.paidDate = O.today();
      return '<form id="payform" data-oform="pay-' + o.ref + '" class="stack" style="gap:16px" novalidate><h3 style="font-size:18px">' + esc(L('uploadReceipt')) + '</h3>' + alertBox(F) +
        '<div class="fields">' + field(F, 'amount', 'fAmount', inp(F, 'pay-' + o.ref, 'amount', 'number', ' inputmode="decimal" min="0.01" step="0.01" required')) +
        field(F, 'paidDate', 'fPaidDate', inp(F, 'pay-' + o.ref, 'paidDate', 'date', ' max="' + O.today() + '" required')) +
        '<div class="field wide"><span class="lbl" id="of-receipt-lbl">' + esc(L('fReceipt')) + '</span><span class="hint" id="of-receipt-hint">PDF, JPG / PNG · ' + MAXMB + ' MB</span>' + filesBox(F, 'pay-' + o.ref, 'receipt', false) + '</div></div>' +
        submitBtn(F, 'submitPay') + '</form>';
    }
    function mainCard(o) {
      var s = TR.settings || {}, st = o.status, q = o.quote, inv = o.invoice;
      var pending = (o.payments || []).filter(function (p) { return p.status === 'Pending'; })[0];
      var lastRejected = (o.payments || []).filter(function (p) { return p.status !== 'Pending'; })[0];
      if (lastRejected && lastRejected.status !== 'Rejected') lastRejected = null;
      var rejNote = lastRejected && !pending ? '<div class="form-alert" role="status">' + ic(I.info, 20, '#B3261E') + '<span><strong>' + esc(L('payRejected')) + '</strong><br>' + esc(Lf('payRejectedSub', { note: lastRejected.note })) + '</span></div>' : '';
      function box(title, body, cls) { return '<section class="card main-card ' + (cls || '') + '"><h2>' + esc(title) + '</h2>' + body + '</section>'; }
      if (st === 'NEW') return box(L('underReview'), '<p>' + esc(Lf('underReviewSub', { review: (lang() === 'ms' ? s.reviewTime_ms : s.reviewTime_en) || review() })) + '</p>');
      if (st === 'APPROVED') return box(L('approved'), '<p>' + esc(L('approvedSub')) + '</p>');
      if (st === 'REJECTED') return box(L('rejected'), (o.reviewNote ? '<p><strong>' + esc(L('reason')) + ':</strong> ' + esc(o.reviewNote) + '</p>' : '') + '<a class="btn btn-red" href="' + href('catalogue', 'products') + '">' + esc(L('newRequest')) + '</a>', 'closed');
      if (st === 'DECLINED' || st === 'WITHDRAWN' || st === 'CANCELLED') return box(L(st === 'CANCELLED' ? 'cancelledMpp' : 'cancelled'), (o.closeReason ? '<p><strong>' + esc(L('reason')) + ':</strong> ' + esc(o.closeReason) + '</p>' : '') + '<p>' + esc(L('cancelledSub')) + '</p><a class="btn btn-red" href="' + href('catalogue', 'products') + '">' + esc(L('newRequest')) + '</a>', 'closed');
      if (st === 'EXPIRED') return box(L('expired'), '<p>' + esc(L('expiredSub')) + '</p><a class="btn btn-red" href="' + href('catalogue', 'products') + '">' + esc(L('newRequest')) + '</a>', 'closed');
      if (st === 'QUOTED' && q) {
        var per = o.quantity ? rm(q.total / o.quantity) + ' × ' + o.quantity : '';
        return '<section class="card main-card attn"><div class="row-between"><h2>' + esc(L('quoteReady')) + '</h2>' + O.chip(Lf('validUntil', { d: d(q.validUntil) }), 'grey') + '</div><p>' + esc(L('quoteReadySub')) + '</p>' +
          '<div class="stat3"><div>' + kv(L('quotation'), esc(q.no)) + '</div><div>' + kv(L('total'), '<span class="big">' + rm(q.total) + '</span>') + '</div><div>' + kv(L('perPiece'), esc(per)) + '</div></div>' +
          '<div class="btnrow">' + docBtn('quote') + '<button type="button" class="btn btn-red" data-oact="accept">' + ic('M20 6L9 17l-5-5', 18, '#fff') + esc(L('accept')) + '</button><button type="button" class="btn btn-line" style="border-color:var(--line2)" data-oact="decline">' + esc(L('decline')) + '</button></div></section>';
      }
      if (st === 'ACCEPTED') return box(L('waitInvoice'), '<p>' + esc(Lf('waitInvoiceSub', { plan: L(o.plan === 'deposit' ? 'planDep' : 'planFull') })) + '</p>');
      if (st === 'INVOICED' && inv) {
        return '<section class="card main-card attn"><div class="row-between"><h2>' + esc(L('payInvoice')) + '</h2>' + O.chip(L(o.plan === 'deposit' ? 'planDep' : 'planFull'), o.plan === 'deposit' ? 'nego' : 'new') + '</div>' +
          '<div class="stat3"><div>' + kv(L('invoice'), esc(inv.no)) + '</div><div>' + kv(L('payNow'), '<span class="big red">' + rm(inv.amountDue) + '</span>') + '</div><div>' +
          (o.plan === 'deposit' ? kv(L('balanceLater'), rm((q ? q.total : 0) - inv.amountDue)) : kv(L('quoteTotal'), q ? rm(q.total) : '')) + '</div></div>' +
          (inv.dueDate ? '<p class="muted">' + esc(L('dueBy')) + ': <strong>' + esc(d(inv.dueDate)) + '</strong></p>' : '') +
          '<div class="btnrow">' + docBtn('invoice', L('viewPdf') + ' – ' + L('invoice')) + '</div>' +
          '<div class="paynote"><strong>' + esc(L('whereToPay')) + '</strong><span>' + esc(Lf('whereToPaySub', { ref: o.ref })) + '</span></div>' + rejNote +
          (pending ? '<div class="notice-wait">' + ic(I.clock, 22, '#0E3A5C') + '<span><strong>' + esc(L('payPending')) + '</strong><br>' + esc(L('payPendingSub')) + '</span></div>' : payForm(o, inv.amountDue)) + '</section>';
      }
      if (['CONFIRMED', 'PRODUCTION', 'READY', 'COMPLETED'].indexOf(st) >= 0) {
        var bal = o.balanceDue > 0 ? o.balanceDue : 0;
        var title = st === 'COMPLETED' ? L('completedTitle') : st === 'READY' ? L('readyTitle') : st === 'PRODUCTION' ? L('inProd') : L(o.plan === 'deposit' ? 'depVerified' : 'verified');
        var balBox = bal > 0 && st !== 'COMPLETED' ? '<section class="notice-bal" role="status"><div class="row">' + ic(I.clock, 22, '#7A4B00') + '<div><strong>' + esc(Lf('balPending', { amt: O.money(bal) })) + '</strong><span>' + esc(L('balPendingSub')) + '</span></div></div>' +
          (pending ? '<div class="notice-wait">' + ic(I.clock, 22, '#0E3A5C') + '<span><strong>' + esc(L('payPending')) + '</strong><br>' + esc(L('payPendingSub')) + '</span></div>' :
            rejNote + (TR.showBal ? '<div class="card" style="padding:18px">' + payForm(o, bal) + '</div><button type="button" class="btn btn-line btn-sm" data-oact="hidebal" style="align-self:flex-start">' + esc(L('hide')) + '</button>' :
              '<button type="button" class="btn btn-red" data-oact="paybal">' + esc(L('payBalance')) + '</button>' + (o.invoice ? docBtn('invoice', L('viewPdf') + ' – ' + L('invoice')) : ''))) + '</section>' : '';
        return balBox + (st === 'COMPLETED' ? '<section class="notice-ok"><div class="row"><span class="okdot">' + ic('M20 6L9 17l-5-5', 20, '#fff') + '</span><h2>' + esc(title) + '</h2></div><p>' + esc(L('completedBody')) + '</p></section>'
          : collectBox(o, s, title) + (st === 'READY' ? '<p class="muted" style="margin:-8px 0 0">' + esc(L('readyRemind')) + '</p>' : ''));
      }
      return '';
    }
    function acceptView(o) {
      var F = form('accept-' + o.ref), q = o.quote;
      if (!F.v.plan) F.v.plan = o.planPref || 'full';
      var half = O.money(q.total / 2);
      return '<section class="card main-card"><div class="stack" style="gap:6px"><h2>' + esc(L('acceptTitle')) + '</h2><p>' + esc(L('acceptSub')) + '</p></div>' +
        '<div class="q-sum"><span class="stack" style="gap:2px;flex-grow:1"><strong>' + esc(L('quotation')) + ' ' + esc(q.no) + '</strong><small>' + esc(o.product + ' × ' + o.quantity) + ' · ' + esc(Lf('validUntil', { d: d(q.validUntil) })) + '</small></span>' + docBtn('quote') + '<strong class="big">' + rm(q.total) + '</strong></div>' +
        '<form id="acceptform" data-oform="accept-' + o.ref + '" class="stack" style="gap:18px" novalidate>' + alertBox(F) +
        '<div class="field"><span class="lbl">' + esc(L('payHow')) + '</span>' + planOpts(F, 'accept-' + o.ref, 'plan', [['full', L('planFull'), L('fullD'), rm(q.total)], ['deposit', L('planDep'), Lf('depD', { half: half }), 'RM ' + half]]) + '</div>' +
        '<div class="fields">' + field(F, 'name', 'typeName', inp(F, 'accept-' + o.ref, 'name', 'text', ' autocomplete="name" required'), { hint: 'typeNameHint', wide: true }) + check(F, 'accept-' + o.ref, 'agree', 'acceptTick', { no: q.no }) + '</div>' +
        '<div class="btnrow" style="border-top:1px solid var(--line);padding-top:18px">' + submitBtn(F, 'acceptBtn') + '<button type="button" class="btn btn-line" style="border-color:var(--line2)" data-oact="back">' + esc(L('back')) + '</button>' +
        '<button type="button" class="linkbtn danger" data-oact="decline">' + esc(L('declineInstead')) + '</button></div></form></section>';
    }
    function orderView(o, ref, token) {
      var st = O.STATUS[o.status] || {}, s = TR.settings || {};
      var needs = o.status === 'QUOTED' || o.status === 'INVOICED' && !(o.payments || []).some(function (p) { return p.status === 'Pending'; });
      var chipHtml = needs ? O.chip(L('actionNeeded'), 'action') : O.chip(O.statusLabel(o.status, lang()), st.kind);
      var docs = (o.quote ? docRow(L('quotation') + ' ' + o.quote.no, d(o.quote.sent) + ' · ' + rm(o.quote.total), 'quote') : '') +
        (o.invoice ? docRow(L('invoice') + ' ' + o.invoice.no, d(o.invoice.sent) + ' · ' + rm(o.invoice.amountDue), 'invoice') : '') +
        '<div class="doc-row"><span class="dicon">' + ic(I.doc, 20, '#0E3A5C') + '</span><span class="dt"><strong>' + esc(L('yourRequest')) + '</strong><small>' + esc(d(o.created)) + ' · ' + esc(Lf('designAttached', { n: (o.designFiles || []).length })) + (o.bofFile ? ' · ' + esc(L('bofAttached')) : '') + '</small></span></div>';
      var pays = (o.payments || []).map(function (p) {
        var k = p.status === 'Verified' ? 'ok' : p.status === 'Rejected' ? 'grey' : 'action';
        return '<div class="doc-row"><span class="dt"><strong>' + esc(kindLabel(p.kind)) + ' · ' + rm(p.amount) + '</strong><small>' + esc(d(p.paidDate)) + '</small></span>' + O.chip(L({ Pending: 'psPending', Verified: 'psVerified', Rejected: 'psRejected' }[p.status]), k) + '</div>';
      }).join('');
      var acts = (o.activity || []).map(function (a) { return '<li><span class="adot"></span><span class="at"><strong>' + esc(a.action) + '</strong>' + (a.detail ? '<small>' + esc(a.detail) + '</small>' : '') + '</span><span class="aw">' + esc(d(a.time)) + '</span></li>'; }).join('');
      var canWithdraw = o.status === 'NEW' || o.status === 'APPROVED';
      return '<section><div class="wrap sect tight stack" style="gap:24px">' + (TR.toast ? '<div class="toast" role="status">' + ic('M20 6L9 17l-5-5', 18, '#1C6B3F') + esc(TR.toast) + '</div>' : '') +
        '<div class="card head-card"><div class="row-between"><div class="stack" style="gap:6px"><span class="ord-no">' + esc(L('orderNo')) + ' ' + esc(o.ref) + '</span><h2>' + esc(o.product + ' × ' + o.quantity) + (o.org ? ' · ' + esc(o.org) : '') + '</h2></div>' + chipHtml + '</div>' + O.tracker(o.status, lang()) + '</div>' +
        '<div class="track-grid"><div class="stack" style="gap:24px">' + (TR.view === 'accept' && o.status === 'QUOTED' ? acceptView(o) : mainCard(o)) +
        '<section class="card list-card"><h2>' + esc(L('documents')) + '</h2>' + docs + (!o.invoice && ['NEW', 'APPROVED', 'QUOTED'].indexOf(o.status) >= 0 ? '<p class="muted" style="margin-top:12px">' + esc(L('invoiceAfter')) + '</p>' : '') + '</section>' +
        (pays ? '<section class="card list-card"><h2>' + esc(L('payments')) + '</h2>' + pays + (o.quote && o.paidTotal ? '<div class="kv-row">' + kv(L('paidSoFar'), rm(o.paidTotal)) + kv(L('balance'), rm(o.balanceDue || 0)) + '</div>' : '') + '</section>' : '') +
        '</div><aside class="stack" style="gap:16px"><section class="card side-card kvs"><h3>' + esc(L('details')) + '</h3>' + kv(L('product'), esc(o.product)) + kv(L('quantity'), esc(Lf('pieces', { n: o.quantity }))) + kv(L('yourBudget'), rm(o.budget)) +
        kv(L('neededBy'), esc(d(o.neededBy))) + kv(L('purpose'), esc(o.purpose)) + (o.sizes ? kv(L('sizes'), esc(o.sizes)) : '') + kv(L('payPlan'), esc(L((o.plan || o.planPref) === 'deposit' ? 'planDep' : 'planFull'))) + '</section>' +
        (acts ? '<section class="card side-card"><h3>' + esc(L('activity')) + '</h3><ol class="acts">' + acts + '</ol></section>' : '') +
        '<section class="card side-card"><h3>' + esc(L('help')) + '</h3><p>' + esc(Lf('helpSub', { ref: o.ref })) + '<br>' + esc(H.T('contact.email')) + ' · ' + esc(H.T('contact.phone')) + '</p>' +
        (canWithdraw ? '<button type="button" class="linkbtn danger" data-oact="withdraw">' + esc(L('withdraw')) + '</button>' : '') + '</section></aside></div></div></section>';
    }
    function docRow(title, meta, which) { return '<div class="doc-row"><span class="dicon">' + ic(I.doc, 20, '#0E3A5C') + '</span><span class="dt"><strong>' + esc(title) + '</strong><small>' + esc(meta) + '</small></span>' + docBtn(which) + '</div>'; }
    function modal(o) {
      if (!TR.modal) return '';
      var F = form('decline-' + o.ref), wd = TR.modal === 'withdraw';
      if (!F.v.reason) F.v.reason = wd ? 'No longer needed' : 'Price too high';
      var reasons = [['Price too high', 'r1'], ['No longer needed', 'r2'], ['Timeline too long', 'r3'], ['Other', 'r4']];
      return '<div class="modal-back" data-oact="closemodal"></div><div class="modal" role="dialog" aria-modal="true" aria-labelledby="mtitle" tabindex="-1" id="omodal">' +
        '<span class="mico">' + ic(I.info, 24, '#CC2323') + '</span><h2 id="mtitle">' + esc(L(wd ? 'wdTitle' : 'decTitle')) + '</h2><p>' + esc(Lf(wd ? 'wdBody' : 'decBody', { no: o.quote ? o.quote.no : '', ref: o.ref })) + '</p>' + alertBox(F) +
        '<form id="declineform" data-oform="decline-' + o.ref + '" class="stack" style="gap:16px" novalidate><div class="field"><label for="of-reason">' + esc(L('whyDecline')) + ' <span class="opt">(' + esc(L('optional')) + ')</span></label><span class="hint">' + esc(L('whyHint')) + '</span>' +
        '<select id="of-reason" data-of="decline-' + o.ref + ':reason">' + reasons.map(function (r) { return '<option value="' + r[0] + '"' + (F.v.reason === r[0] ? ' selected' : '') + '>' + esc(L(r[1])) + '</option>'; }).join('') + '</select></div>' +
        '<div class="btnrow end"><button type="button" class="btn btn-line" style="border-color:var(--line2)" data-oact="closemodal">' + esc(L(wd ? 'keepReq' : 'keep')) + '</button>' + submitBtn(F, wd ? 'wdBtn' : 'decBtn') + '</div></form></div>';
    }

    /* ---------------------------------------------------------------- actions */
    function cur() { var p = H.parts(); return { ref: decodeURIComponent(p[1] || ''), token: decodeURIComponent(p[2] || '') }; }
    function afterChange(out, toastKey) {
      TR.data = out.order; TR.view = ''; TR.modal = ''; TR.showBal = false; TR.toast = L(toastKey);
      H.render(true); var t = document.querySelector('.toast'); if (t) t.scrollIntoView({ block: 'center' });
      setTimeout(function () { TR.toast = ''; }, 100);
    }
    function submitAccept() {
      var c = cur(), F = form('accept-' + c.ref), e = {};
      if (!String(F.v.name || '').trim()) e.name = L('errRequired');
      if (!F.v.agree) e.agree = L('errTick');
      F.err = e;
      if (Object.keys(e).length) { F.status = 'error'; F.msg = L('errSummary'); H.render(true); focusFirstError(); return; }
      F.status = 'sending'; H.render(true);
      O.api('accept', { ref: c.ref, token: c.token, plan: F.v.plan, name: F.v.name }).then(function (out) { FORMS['accept-' + c.ref] = newForm(); afterChange(out, 'toastAccepted'); })
        .catch(function (err) { F.status = 'error'; F.msg = errMsg(err); H.render(true); focusFirstError(); });
    }
    function submitDecline() {
      var c = cur(), F = form('decline-' + c.ref);
      F.status = 'sending'; H.render(true);
      O.api('decline', { ref: c.ref, token: c.token, reason: F.v.reason || '' }).then(function (out) { FORMS['decline-' + c.ref] = newForm(); afterChange(out, 'toastCancelled'); })
        .catch(function (err) { F.status = 'error'; F.msg = errMsg(err); H.render(true); var m = document.getElementById('omodal'); if (m) m.focus(); });
    }
    function submitPay() {
      var c = cur(), F = form('pay-' + c.ref), v = F.v, e = {};
      if (!(parseFloat(v.amount) > 0)) e.amount = L('errAmount');
      if (!v.paidDate || v.paidDate > O.today()) e.paidDate = L('errPaid');
      if (!(F.files.receipt || []).length) e.receipt = L('errReceipt');
      F.err = e;
      if (Object.keys(e).length) { F.status = 'error'; F.msg = L('errSummary'); H.render(true); focusFirstError(); return; }
      F.status = 'sending'; H.render(true);
      O.readFile(F.files.receipt[0]).then(function (file) { return O.api('pay', { ref: c.ref, token: c.token, amount: parseFloat(v.amount).toFixed(2), paidDate: v.paidDate, file: file }); })
        .then(function (out) { FORMS['pay-' + c.ref] = newForm(); afterChange(out, 'toastPaid'); })
        .catch(function (err) { F.status = 'error'; F.msg = errMsg(err); H.render(true); focusFirstError(); });
    }
    function openBof(btn) {
      var label = btn.innerHTML;
      var win = null; try { win = window.open('', '_blank'); if (win) win.document.write('<p style="font-family:sans-serif;padding:24px">' + esc(L('opening')) + '</p>'); } catch (e) { win = null; }
      btn.disabled = true; btn.textContent = L('opening');
      O.api('bof').then(function (out) { O.openFile(out, win); })
        .catch(function (err) { if (win) win.close(); window.alert(errMsg(err)); })
        .then(function () { btn.disabled = false; btn.innerHTML = label; });
    }
    function openDoc(btn) {
      var c = cur(), label = btn.innerHTML;
      var win = null; try { win = window.open('', '_blank'); if (win) win.document.write('<p style="font-family:sans-serif;padding:24px">' + esc(L('opening')) + '</p>'); } catch (e) { win = null; }
      btn.disabled = true; btn.textContent = L('opening');
      O.api('doc', { ref: c.ref, token: c.token, which: btn.getAttribute('data-which') }).then(function (out) { O.openFile(out, win); })
        .catch(function (err) { if (win) win.close(); window.alert(errMsg(err)); })
        .then(function () { btn.disabled = false; btn.innerHTML = label; });
    }

    /* file inputs */
    function addFiles(formName, key, fileList) {
      var F = form(formName), multiple = key === 'design';
      var list = F.files[key] || [], problem = '';
      Array.prototype.forEach.call(fileList || [], function (file) {
        var bad = O.checkFile(file, MAXMB, false);
        if (bad) { problem = bad === 'size' ? Lf('errFileSize', { n: MAXMB }) : L('errFileType'); return; }
        if (multiple ? list.length >= MAXFILES : list.length >= 1) { problem = Lf('errTooMany', { m: MAXFILES }); return; }
        list.push(file);
      });
      F.files[key] = list;
      if (problem) F.err[key] = problem; else delete F.err[key];
      H.render(true);
      var el = document.getElementById(problem ? 'of-' + key : 'of-' + key + '-lbl'); if (el && problem) el.focus();
    }

    document.addEventListener('input', function (e) {
      var spec = e.target.getAttribute && e.target.getAttribute('data-of'); if (!spec) return;
      var p = spec.split(':'), F = form(p[0]), k = p[1];
      F.v[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
      if (F.err[k]) { delete F.err[k]; e.target.removeAttribute('aria-invalid'); var m = document.getElementById('of-' + k + '-err'); if (m) m.hidden = true; }
    });
    document.addEventListener('change', function (e) {
      var t = e.target, spec = t.getAttribute && t.getAttribute('data-of');
      if (spec) {
        var p = spec.split(':'), F = form(p[0]); F.v[p[1]] = t.type === 'checkbox' ? t.checked : t.value;
        if (F.err[p[1]]) { delete F.err[p[1]]; t.removeAttribute('aria-invalid'); var m = document.getElementById('of-' + p[1] + '-err'); if (m) m.hidden = true; }
        if (t.type === 'radio' || p[1] === 'product') H.render(true);
      }
      var fs = t.getAttribute && t.getAttribute('data-ofile');
      if (fs) { var q = fs.split(':'); addFiles(q[0], q[1], t.files); }
    });
    document.addEventListener('submit', function (e) {
      var n = e.target.getAttribute && e.target.getAttribute('data-oform'); if (!n) return;
      e.preventDefault();
      if (form(n).status === 'sending') return;
      if (n === 'quote') submitQuote(); else if (n === 'lookup') submitLookup(); else if (n.indexOf('accept-') === 0) submitAccept();
      else if (n.indexOf('decline-') === 0) submitDecline(); else if (n.indexOf('pay-') === 0) submitPay();
    });
    ['dragover', 'dragleave', 'drop'].forEach(function (type) {
      document.addEventListener(type, function (e) {
        var z = e.target.closest && e.target.closest('[data-odrop]'); if (!z) return;
        e.preventDefault();
        if (type === 'dragover') z.classList.add('over'); else z.classList.remove('over');
        if (type === 'drop') { var q = z.getAttribute('data-odrop').split(':'); addFiles(q[0], q[1], e.dataTransfer.files); }
      });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && TR.modal) { TR.modal = ''; H.render(true); } });
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-oact]'); if (!b) return;
      var a = b.getAttribute('data-oact');
      if (a === 'rmfile') { var F = form(b.getAttribute('data-form')), k = b.getAttribute('data-key'); (F.files[k] || []).splice(+b.getAttribute('data-i'), 1); H.render(true); }
      else if (a === 'reload') { var c = cur(); loadOrder(c.ref, c.token); }
      else if (a === 'accept') { TR.view = 'accept'; H.render(true); var h = document.querySelector('.main-card h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); } }
      else if (a === 'back') { TR.view = ''; H.render(true); }
      else if (a === 'decline' || a === 'withdraw') { TR.modal = a === 'withdraw' ? 'withdraw' : 'decline'; H.render(true); var m = document.getElementById('omodal'); if (m) m.focus(); }
      else if (a === 'closemodal') { TR.modal = ''; H.render(true); }
      else if (a === 'paybal') { TR.showBal = true; H.render(true); }
      else if (a === 'hidebal') { TR.showBal = false; H.render(true); }
      else if (a === 'doc') openDoc(b);
      else if (a === 'bof') openBof(b);
    });

    return { ui: UI, pages: { quote: pageQuote, track: pageTrack } };
  };
})();
