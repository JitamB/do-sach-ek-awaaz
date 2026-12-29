// Written by the hunt scripts. Counts are recordings, newest voice and public voice
export default [
 {
  "id": "otp",
  "show": "{Dont} share your OTP.",
  "heard": "Do share your OTP",
  "harm": "The warning sounds like its opposite.",
  "fixed": "Don't share your OTP.",
  "wrong": [
   4,
   5
  ],
  "public": [
   0,
   2
  ],
  "fixedRight": [
   2,
   2
  ],
  "warned": 0,
  "clip": "clips/bug-otp.mp3",
  "fixedClip": "clips/bug-otp-fixed.mp3",
  "request": "20261228_ad92d6d3-fd6c-4306-8f43-688e1e999ee3",
  "ear": "Do share your OTP"
 },
 {
  "id": "payment",
  "show": "PAYMENT {FAILED}",
  "heard": "Paymat Frelet",
  "harm": "You never learn that it failed. It comes out different each time.",
  "fixed": "Payment failed",
  "wrong": [
   3,
   3
  ],
  "public": [
   0,
   2
  ],
  "fixedRight": [
   2,
   2
  ],
  "warned": 3,
  "clip": "clips/bug-payment.mp3",
  "fixedClip": "clips/bug-payment-fixed.mp3",
  "request": "20261228_90b9dd76-2967-4116-918f-9882026ba497"
 },
 {
  "id": "dose",
  "show": "Take {.25} mg at night.",
  "heard": "Take twenty five milligram at night",
  "harm": "A hundred times the dose.",
  "fixed": "Take 0.25 mg at night.",
  "wrong": [
   4,
   4
  ],
  "public": [
   1,
   2
  ],
  "fixedRight": [
   2,
   2
  ],
  "warned": 0,
  "clip": "clips/bug-dose.mp3",
  "fixedClip": "clips/bug-dose-fixed.mp3",
  "request": "20261228_db24e161-d7df-4ecd-b95d-8b29ed89c7fa"
 },
 {
  "id": "blood",
  "show": "Patient needs O{-} blood.",
  "heard": "Patient needs O blood",
  "harm": "Negative or positive? Nobody can tell.",
  "fixed": "Patient needs O negative blood.",
  "wrong": [
   3,
   3
  ],
  "public": [
   2,
   2
  ],
  "fixedRight": [
   2,
   2
  ],
  "warned": 0,
  "clip": "clips/bug-blood.mp3",
  "fixedClip": "clips/bug-blood-fixed.mp3",
  "request": "20261228_e668526c-b063-4b15-94f0-479424224c43"
 },
 {
  "id": "bold",
  "show": "{𝗗𝗼 𝗻𝗼𝘁} pay online.",
  "heard": "Pay online",
  "harm": "The opposite of the message.",
  "fixed": "Do not pay online.",
  "wrong": [
   3,
   3
  ],
  "public": [
   2,
   2
  ],
  "fixedRight": [
   2,
   2
  ],
  "warned": 0,
  "clip": "clips/bug-bold.mp3",
  "fixedClip": "clips/bug-bold-fixed.mp3",
  "request": "20261228_620be49b-8287-4cc9-8508-3c83d42a8abf"
 },
 {
  "id": "crore",
  "show": "Your balance is Rs.500 {Cr.}",
  "heard": "Your balance is five hundred crore rupees",
  "harm": "Banks write Cr. for credit. Here 500 rupees becomes 5 billion.",
  "fixed": "Your balance is Rs.500 credit.",
  "wrong": [
   6,
   6
  ],
  "public": [
   4,
   4
  ],
  "fixedRight": [
   3,
   3
  ],
  "warned": 0,
  "clip": "clips/bug-crore.mp3",
  "fixedClip": "clips/bug-crore-fixed.mp3",
  "request": "20261228_1eaeaa83-631c-46fc-8216-d7c30a68d16c"
 },
 {
  "id": "balance",
  "show": "Your account balance is {-}₹1,200.",
  "heard": "Your account balance is one thousand two hundred rupees",
  "harm": "You owe it. You don’t have it.",
  "fixed": "Your account balance is minus ₹1,200.",
  "wrong": [
   3,
   3
  ],
  "public": [
   2,
   2
  ],
  "fixedRight": [
   2,
   2
  ],
  "warned": 0,
  "clip": "clips/bug-balance.mp3",
  "fixedClip": "clips/bug-balance-fixed.mp3",
  "request": "20261228_24866b78-78e6-4414-936c-da9b52029389"
 },
 {
  "id": "flight",
  "show": "Your {ﬂ}ight is at {ﬁ}ve.",
  "heard": "Your right is at V",
  "harm": "Text copied from a PDF loses its letters.",
  "fixed": "Your flight is at five.",
  "wrong": [
   6,
   6
  ],
  "public": [
   4,
   4
  ],
  "fixedRight": [
   4,
   4
  ],
  "warned": 0,
  "clip": "clips/bug-flight.mp3",
  "fixedClip": "clips/bug-flight-fixed.mp3",
  "request": "20261228_9b1b6227-06a9-4c50-9464-fdaa9a0ca61c"
 },
 {
  "id": "tablet",
  "show": "Take 1{½} tablets at night.",
  "heard": "Take one tablet at night",
  "harm": "Half a tablet is missing.",
  "fixed": "Take 1 and a half tablets at night.",
  "wrong": [
   3,
   3
  ],
  "public": [
   2,
   2
  ],
  "fixedRight": [
   2,
   2
  ],
  "warned": 0,
  "clip": "clips/bug-tablet.mp3",
  "fixedClip": "clips/bug-tablet-fixed.mp3",
  "request": "20261228_f01672dc-adbe-4549-bb5e-1e0553e0b206"
 },
 {
  "id": "midnight",
  "show": "Train at {00}:30.",
  "heard": "Train at twelve thirty",
  "harm": "Noon or midnight? Nobody can tell.",
  "fixed": "Train at 12:30 am.",
  "wrong": [
   7,
   7
  ],
  "public": [
   4,
   4
  ],
  "fixedRight": [
   4,
   4
  ],
  "warned": 0,
  "clip": "clips/bug-midnight.mp3",
  "fixedClip": "clips/bug-midnight-fixed.mp3",
  "request": "20261228_ed4a3f51-cbfc-4d3f-bd84-c6471642a730"
 },
 {
  "id": "turn",
  "show": "Turn {⬅️} at the temple.",
  "heard": "Turn at the temple",
  "harm": "Turn where?",
  "fixed": "Turn left at the temple.",
  "wrong": [
   3,
   3
  ],
  "public": [
   2,
   2
  ],
  "fixedRight": [
   2,
   2
  ],
  "warned": 0,
  "clip": "clips/bug-turn.mp3",
  "fixedClip": "clips/bug-turn-fixed.mp3",
  "request": "20261228_680fa5c7-a55a-49a0-8c61-4f29cd4ed00c"
 },
 {
  "id": "doctor",
  "show": "Rs.500 {Dr.} from your account.",
  "heard": "Five hundred rupees Doctor from your account",
  "harm": "A debit turns into a doctor.",
  "fixed": "Rs.500 debit from your account.",
  "wrong": [
   5,
   5
  ],
  "public": [
   2,
   2
  ],
  "fixedRight": [
   2,
   2
  ],
  "warned": 0,
  "clip": "clips/bug-doctor.mp3",
  "fixedClip": "clips/bug-doctor-fixed.mp3",
  "request": "20261228_cd010b7a-b1c0-4c9f-b31a-cbad3d1e4a21"
 }
];
