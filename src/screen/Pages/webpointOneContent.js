import { FiShoppingBag, FiCpu, FiBox, FiDollarSign, FiUsers, FiBriefcase, FiCreditCard, FiShoppingCart, FiTruck, FiSend, FiBarChart2, FiSettings } from 'react-icons/fi';

export const oneModules = [
  {id:'sales',name:'Sales and POS',icon:FiShoppingBag,color:'#7375ee',description:'Serve customers. Keep every sale connected.',items:['Point of sale','Sales','Invoices','Quotations']},
  {id:'manufacturing',name:'Manufacturing',icon:FiCpu,color:'#d79440',description:'From recipe to finished product.',items:['Recipes','Production orders']},
  {id:'inventory',name:'Inventory',icon:FiBox,color:'#48a797',description:'Every product. Every location.',items:['Stock by location','Stock ledger','Transfers','Adjustments','Products','Categories','Units','Warehouses']},
  {id:'costing',name:'Product Costing',icon:FiDollarSign,color:'#ae79be',description:'Understand what every product costs.',items:['Product costing']},
  {id:'crm',name:'CRM and Loyalty',icon:FiUsers,color:'#d47da2',description:'Build lasting customer relationships.',items:['Customers','Loyalty tiers','Loyalty rewards']},
  {id:'hr',name:'HR and Payroll',icon:FiBriefcase,color:'#8296c2',description:'Take care of your people.',items:['Employees','Attendance','Leave','Payroll','Commissions','Commission rules','Departments','Positions']},
  {id:'finance',name:'Finance',icon:FiCreditCard,color:'#559bc2',description:'A clear view of your money.',items:['Expenses','Payments','Cash & bank ledger','Accounts','Expense categories']},
  {id:'purchasing',name:'Purchasing',icon:FiShoppingCart,color:'#b49a5c',description:'Keep your supply chain moving.',items:['Purchase orders','Supplier invoices','Suppliers']},
  {id:'delivery',name:'Delivery and Fleet',icon:FiTruck,color:'#64a9bb',description:'Deliver on your promises.',items:['Deliveries','Vehicles','Fuel & maintenance']},
  {id:'marketing',name:'Marketing',icon:FiSend,color:'#bc886f',description:'Make every campaign count.',items:['Campaigns','Audiences']},
  {id:'reports',name:'Reports',icon:FiBarChart2,color:'#8b82c8',description:'Turn business data into decisions.',items:['Business reports','Branch comparison']},
  {id:'admin',name:'Administration',icon:FiSettings,color:'#8392a0',description:'Your team, access and preferences.',items:['Branches','Users','Roles & permissions','Settings','Audit log','Alerts']},
];
export const oneRoles = {
  'System Administrator':oneModules.map(m=>m.id),
  'Branch Manager':['sales','inventory','crm','hr','finance','purchasing','delivery','marketing','reports','admin'],
  'Cashier':['sales','inventory','crm'],
  'HR Manager':['hr','reports','admin'],
  'Accountant':['sales','crm','hr','finance','purchasing','delivery','marketing','reports','admin'],
};
export const oneBranches=['All branches','Head Office','Showroom 1 - City Centre','Warehouse'];

// Detailed screens were not supplied; these records illustrate each workflow only.
const samples={
 sales:{columns:['Reference','Customer','Total (LKR)','Status'],rows:[['SO-1001','Sample customer A','18500','Completed'],['SO-1002','Sample customer B','24750','Pending'],['SO-1003','Sample customer C','9800','Draft']]},
 manufacturing:{columns:['Reference','Product','Quantity','Status'],rows:[['MO-001','Classic dining chair','24','In progress'],['MO-002','Oak side table','12','Planned'],['MO-003','Storage cabinet','8','Completed']]},
 inventory:{columns:['Product','SKU','On hand','Status'],rows:[['Classic dining chair','WP-001','42','In stock'],['Oak side table','WP-002','4','Low stock'],['Storage cabinet','WP-003','18','In stock']]},
 costing:{columns:['Product','Materials (LKR)','Labour (LKR)','Total (LKR)'],rows:[['Classic dining chair','6500','2200','8700'],['Oak side table','8200','2800','11000'],['Storage cabinet','16500','4200','20700']]},
 crm:{columns:['Customer','Tier','Points','Status'],rows:[['Sample customer A','Gold','420','Active'],['Sample customer B','Silver','180','Active'],['Sample customer C','Bronze','60','Active']]},
 hr:{columns:['Employee','Department','Position','Status'],rows:[['Sample employee A','Sales','Sales executive','Active'],['Sample employee B','Operations','Warehouse lead','Active'],['Sample employee C','Finance','Accountant','On leave']]},
 finance:{columns:['Reference','Description','Amount (LKR)','Status'],rows:[['FIN-001','Showroom rent','65000','Recorded'],['FIN-002','Customer payment','24750','Received'],['FIN-003','Utilities','12500','Pending']]},
 purchasing:{columns:['Reference','Supplier','Total (LKR)','Status'],rows:[['PO-001','Sample supplier A','120000','Received'],['PO-002','Sample supplier B','84500','Pending'],['PO-003','Sample supplier C','56000','Draft']]},
 delivery:{columns:['Reference','Vehicle','Destination','Status'],rows:[['DEL-001','Sample van A','City Centre','Dispatched'],['DEL-002','Sample van B','Head Office','Planned'],['DEL-003','Sample van A','Warehouse','Delivered']]},
 marketing:{columns:['Campaign','Audience','Channel','Status'],rows:[['New collection','Returning customers','Email','Draft'],['Weekend offers','Local shoppers','Social','Scheduled'],['Customer rewards','Loyalty members','Email','Completed']]},
 reports:{columns:['Report','Period','Scope','Status'],rows:[['Sales summary','This month','All branches','Available'],['Stock overview','Current','Warehouse','Available'],['Financial summary','This month','Head Office','Available']]},
 admin:{columns:['Name','Type','Access','Status'],rows:[['Head Office','Branch','Administrator','Active'],['Showroom team','User group','Branch Manager','Active'],['Stock notification','Alert','Operations','Enabled']]},
};
const workspaceSamples={
  'Recipes':{columns:['Recipe','Product','Version','Status'],rows:[['Chair assembly','Classic dining chair','1.2','Active'],['Table assembly','Oak side table','1.0','Active'],['Cabinet assembly','Storage cabinet','2.0','Draft']]},
  'Stock ledger':{columns:['Reference','Product','Movement','Quantity'],rows:[['STK-001','Classic dining chair','Received','24'],['STK-002','Oak side table','Sold','2'],['STK-003','Storage cabinet','Transferred','6']]},
  'Transfers':{columns:['Reference','Product','Destination','Quantity'],rows:[['TR-001','Classic dining chair','City Centre','12'],['TR-002','Oak side table','Head Office','4'],['TR-003','Storage cabinet','Warehouse','6']]},
  'Adjustments':{columns:['Reference','Product','Reason','Quantity'],rows:[['ADJ-001','Classic dining chair','Count correction','2'],['ADJ-002','Oak side table','Returned stock','1'],['ADJ-003','Storage cabinet','Count correction','3']]},
  'Categories':{columns:['Category','Description','Status'],rows:[['Seating','Chairs and stools','Active'],['Tables','Dining and side tables','Active'],['Storage','Cabinets and shelves','Active']]},
  'Units':{columns:['Unit','Symbol','Description'],rows:[['Each','ea','Individual product'],['Kilogram','kg','Material weight'],['Metre','m','Material length']]},
  'Warehouses':{columns:['Warehouse','Location','Status'],rows:[['Main warehouse','Head Office','Active'],['Showroom stockroom','City Centre','Active'],['Distribution hub','Warehouse','Active']]},
  'Loyalty tiers':{columns:['Tier','Minimum points','Benefit','Status'],rows:[['Bronze','0','Member rewards','Active'],['Silver','100','Silver rewards','Active'],['Gold','300','Gold rewards','Active']]},
  'Loyalty rewards':{columns:['Reward','Points','Description','Status'],rows:[['Member voucher','100','Sample store voucher','Available'],['Delivery reward','200','Sample delivery benefit','Available'],['Gold voucher','400','Sample premium voucher','Draft']]},
  'Attendance':{columns:['Employee','Date','Clock in','Status'],rows:[['Sample employee A','2026-11-02','08:30','Present'],['Sample employee B','2026-11-02','08:45','Present'],['Sample employee C','2026-11-02','—','Absent']]},
  'Leave':{columns:['Employee','Leave type','Dates','Status'],rows:[['Sample employee A','Annual','Nov 09–10','Approved'],['Sample employee B','Personal','Nov 12','Pending'],['Sample employee C','Annual','Nov 16–17','Pending']]},
  'Payroll':{columns:['Employee','Period','Gross (LKR)','Status'],rows:[['Sample employee A','November','65000','Draft'],['Sample employee B','November','82000','Draft'],['Sample employee C','November','95000','Reviewed']]},
  'Commissions':{columns:['Employee','Period','Amount (LKR)','Status'],rows:[['Sample employee A','November','4200','Draft'],['Sample employee B','November','5600','Reviewed'],['Sample employee C','November','3100','Draft']]},
  'Commission rules':{columns:['Rule','Basis','Rate','Status'],rows:[['Standard sales','Net sales','2%','Active'],['Collection bonus','Collected sales','1%','Active'],['Campaign reward','Selected products','3%','Draft']]},
  'Departments':{columns:['Department','Lead','Status'],rows:[['Sales','Sample lead A','Active'],['Operations','Sample lead B','Active'],['Finance','Sample lead C','Active']]},
  'Positions':{columns:['Position','Department','Status'],rows:[['Sales executive','Sales','Active'],['Warehouse lead','Operations','Active'],['Accountant','Finance','Active']]},
  'Accounts':{columns:['Account','Type','Balance (LKR)','Status'],rows:[['Main bank account','Bank','480000','Active'],['Showroom cash','Cash','35000','Active'],['Petty cash','Cash','12000','Active']]},
  'Expense categories':{columns:['Category','Description','Status'],rows:[['Rent','Property expenses','Active'],['Utilities','Electricity and water','Active'],['Transport','Business travel','Active']]},
  'Suppliers':{columns:['Supplier','Category','Balance (LKR)','Status'],rows:[['Sample supplier A','Materials','45000','Active'],['Sample supplier B','Packaging','12000','Active'],['Sample supplier C','Transport','0','Active']]},
  'Vehicles':{columns:['Vehicle','Type','Assigned team','Status'],rows:[['Sample van A','Delivery van','City Centre','Available'],['Sample van B','Delivery van','Head Office','In use'],['Sample truck C','Truck','Warehouse','Available']]},
  'Fuel & maintenance':{columns:['Vehicle','Entry','Amount (LKR)','Status'],rows:[['Sample van A','Fuel','12500','Recorded'],['Sample van B','Service','18500','Scheduled'],['Sample truck C','Fuel','24000','Recorded']]},
  'Audiences':{columns:['Audience','Criteria','Members','Status'],rows:[['Returning customers','Repeat purchases','120','Active'],['Local shoppers','Showroom customers','240','Active'],['Loyalty members','Enrolled members','85','Active']]},
  'Branch comparison':{columns:['Branch','Sales (LKR)','Orders','Period'],rows:[['Head Office','245000','24','November'],['City Centre','382000','38','November'],['Warehouse','156000','12','November']]},
  'Branches':{columns:['Branch','Type','Location','Status'],rows:[['Head Office','Office','Main office','Active'],['City Centre','Showroom','City Centre','Active'],['Warehouse','Distribution','Warehouse','Active']]},
  'Users':{columns:['User','Role','Branch access','Status'],rows:[['Sample administrator','Administrator','All branches','Active'],['Sample manager','Branch Manager','City Centre','Active'],['Sample cashier','Cashier','City Centre','Active']]},
  'Roles & permissions':{columns:['Role','Scope','Access summary','Status'],rows:[['Administrator','All branches','Business administration','Active'],['Branch Manager','Assigned branch','Branch operations','Active'],['Cashier','Assigned branch','Sales workspace','Active']]},
  'Settings':{columns:['Setting','Value','Scope'],rows:[['Currency','LKR','Business'],['Default branch','Head Office','Workspace'],['Time zone','Asia/Colombo','Business']]},
  'Audit log':{columns:['Event','Sample user','Date','Result'],rows:[['Stock record updated','Sample manager','2026-11-02','Recorded'],['Report exported','Sample accountant','2026-11-02','Recorded'],['Role reviewed','Sample administrator','2026-11-02','Recorded']]},
  'Alerts':{columns:['Alert','Area','Priority','Status'],rows:[['Low stock: oak side table','Inventory','Medium','Open'],['Pending supplier invoice','Purchasing','Medium','Open'],['Payroll review due','HR and Payroll','High','Open']]},
};
export function oneSample(moduleId,workspace) {
  const base=workspaceSamples[workspace]||samples[moduleId];
  return {columns:base.columns,rows:base.rows.map((values,index)=>({id:`${moduleId}-${workspace}-${index}`,branch:oneBranches[1+index%3],values:[...values]}))};
}
