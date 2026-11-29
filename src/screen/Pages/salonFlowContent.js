// Sample product/service data adapted from the supplied SalonFlow screens.
export const salonServices = [
  { name:'Balayage refresh', category:'Colour', duration:150, price:17500 },
  { name:'Brow shaping', category:'Beauty', duration:30, price:2400 },
  { name:'Gel manicure', category:'Nails', duration:45, price:4200 },
  { name:'Gloss & blow dry', category:'Hair', duration:45, price:3500 },
  { name:'Hydrating facial', category:'Skin', duration:60, price:6500 },
  { name:'Scalp ritual', category:'Hair', duration:45, price:5500 },
  { name:'Signature haircut', category:'Hair', duration:60, price:4500 },
  { name:'Signature pedicure', category:'Nails', duration:60, price:5200 },
];
export const salonProducts = [
  { name:'Botanical Scalp Oil', sku:'SF-HAIR-002', stock:4, price:6200 },
  { name:'Color Care Conditioner', sku:'SF-HAIR-003', stock:7, price:4700 },
  { name:'Cuticle Care Oil', sku:'SF-NAIL-001', stock:12, price:2600 },
  { name:'Hydrating Shampoo', sku:'SF-HAIR-001', stock:18, price:5400 },
  { name:'Hydration Treatment Base', sku:'SF-STUDIO-001', stock:400, price:0 },
  { name:'Radiance SPF 50', sku:'SF-SKIN-002', stock:16, price:5900 },
  { name:'Vitamin C Serum', sku:'SF-SKIN-001', stock:3, price:7800 },
];
export const salonStaff = [
  { name:'Amara Perera', role:'Lead Stylist', specialty:'Colour, cuts & styling' },
  { name:'Ishani de Mel', role:'Stylist', specialty:'Hair & beauty services' },
  { name:'Leah Silva', role:'Skin Therapist', specialty:'Facials & brow shaping' },
  { name:'Nisha Fernando', role:'Colour Specialist', specialty:'Balayage & colour' },
  { name:'Tara Wijesinghe', role:'Nail Artist', specialty:'Manicure & pedicure' },
];
export const salonClients = ['Anya Jayasinghe','Ava Thompson','Chloe Davis','Emma Wilson','Isabella Morgan','Mia Anderson','Olivia Bennett','Rhea Samarasinghe','Sienna Clarke','Sofia Williams','Alex Taylor'].map((name,i)=>({name,email:`client${i+1}@salon-demo.example.test`,phone:'Not supplied in demo'}));
export const initialAppointments = [
  { id:1, date:'2026-11-23', time:'10:00', client:'Chloe Davis', service:'Scalp ritual', stylist:'Amara Perera', status:'Confirmed' },
  { id:2, date:'2026-11-23', time:'11:30', client:'Anya Jayasinghe', service:'Signature pedicure', stylist:'Tara Wijesinghe', status:'Confirmed' },
  { id:3, date:'2026-11-24', time:'14:30', client:'Sienna Clarke', service:'Hydrating facial', stylist:'Leah Silva', status:'Confirmed' },
  { id:4, date:'2026-11-25', time:'10:00', client:'Rhea Samarasinghe', service:'Balayage refresh', stylist:'Nisha Fernando', status:'Confirmed' },
  { id:5, date:'2026-11-25', time:'10:30', client:'Alex Taylor', service:'Brow shaping', stylist:'Ishani de Mel', status:'Confirmed' },
];
export const salonCurrency = value => `LKR ${value.toLocaleString('en-LK',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
