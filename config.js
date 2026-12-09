// ตั้งค่าระบบ Check-in
// วาง URL ของ Google Apps Script Web App (ลงท้ายด้วย /exec) ไว้ในเครื่องหมายคำพูดด้านล่าง
// ถ้าปล่อยว่างไว้ หน้าเว็บจะทำงานใน "โหมดทดลอง" (ไม่บันทึกข้อมูลจริง ใช้รหัส 0000000000 ทดสอบได้)
window.CHECKIN_CONFIG = {
  API_URL: "https://script.google.com/macros/s/AKfycbwuXx83vYWa8PNj-C0_fFTLOW92hxDGCjK6Ja-vA4fLoQ5gHyGnJ0E-ANzDy2Bn6gqXJw/exec",
  EVENT_TITLE: "Homeroom DIT68",
  EVENT_SUBTITLE: "ชี้แจงการเลือกสายการเรียนและการฝึกงาน"
};
