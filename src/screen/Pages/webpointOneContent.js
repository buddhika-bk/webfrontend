import { FiActivity, FiArchive, FiBarChart2, FiBox, FiBriefcase, FiCalendar, FiClipboard, FiCoffee, FiCpu, FiCreditCard, FiDollarSign, FiFileText, FiHeart, FiHome, FiMap, FiMessageCircle, FiMonitor, FiPercent, FiPieChart, FiSend, FiSettings, FiShoppingBag, FiShoppingCart, FiTool, FiTruck, FiUser, FiUsers } from 'react-icons/fi';

// The 27 apps, their groups and menus follow the Webpoint One user guide in public/documents.
export const oneGroups = [
  {name:'Sell',text:'Every way your customers buy from you.',modules:[
    {id:'sales',name:'Sales',icon:FiShoppingBag,color:'#5f63e6',description:'Make quotations and invoices, take payments and handle returns.',items:['Sales','New invoice','Orders','Credit memos','Estimates','New estimate','Quotation records']},
    {id:'pos',name:'POS',icon:FiMonitor,color:'#3c8f80',description:'A quick till for walk-in customers, with full control of cash and shifts.',items:['Dashboard','Open till','Today’s takings','Shifts & cash-up','Reconcile sales','Gift vouchers','Electronic journal','Voids & overrides','Price divergence','POS settings','Sale restrictions','Discount rules','Daily closing records']},
    {id:'customers',name:'Customers',icon:FiUser,color:'#c25f88',description:'Customer details, balances, credit limits and special prices in one place.',items:['Customer centre','Distributors','Customer records','Customer types','Type prices']},
    {id:'crm',name:'CRM',icon:FiUsers,color:'#b8609a',description:'Follow up enquiries until they become sales, and reward loyal customers.',items:['Dashboard','Workqueue','Leads','Deals','Activities','Lead intake','Campaigns','Sales performance','Reports','CRM setup','Loyalty earning rules','Loyalty tiers','Loyalty rewards']},
    {id:'marketing',name:'Marketing',icon:FiSend,color:'#a96f55',description:'Plan and publish social media posts and see how campaigns perform.',items:['Dashboard','Posts','Calendar','Content library','Accounts','Groups','Analytics','Campaigns','Campaign spend','Setup']},
    {id:'distributor',name:'Distributor',icon:FiMap,color:'#c0584b',description:'Sell to shops through sales reps and vans, then settle each day.',items:['Orders','Store','Dispatch','Settle','Van sales','Shop returns','Sales team','Routes','Roster','Rep activity','Shop map','Distributors','Vehicles & couriers']},
  ]},
  {name:'Make & stock',text:'From the supplier to the shelf to the customer’s door.',modules:[
    {id:'purchasing',name:'Purchases',icon:FiShoppingCart,color:'#9a7e3c',description:'Buy from suppliers and receive the goods into stock.',items:['Purchase orders','Order entry & receiving','GRN','Debit notes','Item receipts','Import costing']},
    {id:'vendors',name:'Vendors',icon:FiClipboard,color:'#837a46',description:'Supplier details, bills and what you owe each supplier.',items:['Vendor centre','Bills & payments','Vendor records']},
    {id:'inventory',name:'Inventory',icon:FiBox,color:'#2f8c7c',description:'Your product list: items, prices, categories, barcodes and stock levels.',items:['Dashboard','Items','Categories','Departments','Item types','Discount plans','Styles','Sizes & colours','Size run','Barcodes','Set item costs','Warranty policies','Analytics','Stock by location','Stock ledger','Units']},
    {id:'warehouse',name:'Warehouse',icon:FiArchive,color:'#3f8a5b',description:'Move stock between stores, count it and keep it correct.',items:['Dashboard','Transfers','Stock adjustments','Stock counts','Where is it','Batches','Expiry','Serial numbers','Warehouses','Stock locations','Reorder rules','Planogram']},
    {id:'manufacturing',name:'Manufacturing',icon:FiCpu,color:'#b97a23',description:'Turn raw materials into finished products, with quality checks.',items:['Dashboard','Recipes','Orders','Customer production requests','Work centers','Quality','MRP','Reports']},
    {id:'costing',name:'Product Costing',icon:FiPercent,color:'#9a63ad',description:'See what each product really costs to make.',items:['Product costs']},
    {id:'delivery',name:'Delivery and Fleet',icon:FiTruck,color:'#3a8396',description:'Plan deliveries and look after company vehicles.',items:['Deliveries','Vehicles','Fuel & maintenance']},
  ]},
  {name:'Money',text:'Where the money is, what is owed and what is planned.',modules:[
    {id:'finance',name:'Finance',icon:FiCreditCard,color:'#3a7fab',description:'Money in and out, bank accounts, cheques and financial reports.',items:['Dashboard','Chart of accounts','Payment / Receipt','Transfer funds','Card settlements','Post-dated cheques','Banking','Petty cash','Exchange rates','Journal entries','Recurring journals','Year-end close','Fixed assets','Statements','Reports','Expenses','Expense categories','Cash & bank ledger']},
    {id:'budgeting',name:'Budgeting',icon:FiPieChart,color:'#6a5fc0',description:'Set yearly budgets and compare them with what you really spend and earn.',items:['Dashboard','Budgets','Approvals','Forecasts & scenarios','Templates','Budget vs actual','Financial statements','Expense & sales analysis','Production plan','Report builder','Alerts','Departments','Settings']},
    {id:'easypay',name:'Easy Pay',icon:FiFileText,color:'#ad6a2c',description:'Sell on instalments and collect the payments on routes.',items:['Dashboard','Due today','Arrears','Team','Agreements','Routes','Customers','Payments','Settlements','Collector days','Day report','Settings']},
    {id:'microfinance',name:'Microfinance',icon:FiDollarSign,color:'#577f3f',description:'Manage members, groups and centres for small loans.',items:['Members','Groups','Centres','Settings']},
  ]},
  {name:'People & work',text:'Your team, their jobs and their conversations.',modules:[
    {id:'hr',name:'HR and Payroll',icon:FiBriefcase,color:'#6579ab',description:'Employees, hiring, attendance, leave and payroll with EPF and ETF.',items:['Dashboard','Employees','Employee documents','Policies & handbook','Recruitment','Hiring requests','New hire onboarding','Probation reviews','Exits & clearance','Attendance & leave','Shifts & roster','Time tracking','Payroll','Commissions','Commission rules','Letter templates','HR settings']},
    {id:'projects',name:'Projects',icon:FiActivity,color:'#4a76c4',description:'Plan jobs, give tasks to people and track time and profit.',items:['Dashboard','All projects','Clients','Task board','Timesheet','Meetings','Project chat','Workload','Profitability','Work in progress','Late work','Templates']},
    {id:'communication',name:'Communication',icon:FiMessageCircle,color:'#2f87a0',description:'Chat with your team and answer customer messages in one inbox.',items:['Chat','Customer inbox','Overview','Meetings','Channels','Connected accounts']},
  ]},
  {name:'Industry suites',text:'Ready-made for businesses that work in their own way.',modules:[
    {id:'restaurant',name:'Restaurant',icon:FiCoffee,color:'#b35b34',description:'Take table orders, send them to the kitchen and bill the guests.',items:['Open floor','Menu setup','Service charge','Reports']},
    {id:'hotel',name:'Hotel',icon:FiHome,color:'#8c6a4a',description:'Room bookings, check-in, check-out and room status.',items:['Front desk','Bookings','Tape chart','Maintenance']},
    {id:'hospital',name:'Hospital',icon:FiHeart,color:'#bd4f63',description:'Patients, appointments, doctors, wards, pharmacy and billing.',items:['Dashboard','Appointments','Patients','Doctors','Queue display','OPD','Emergency','Wards','Theatre','Radiology','Laboratory','Pharmacy','Billing & invoices','Insurance','Doctor payouts','Medical records']},
    {id:'booking',name:'Booking',icon:FiCalendar,color:'#7a62b8',description:'Bookings and appointments for services, with a shared calendar.',items:['Calendar','Bookings','Clients','Availability','Quotations','Programmes','Settings']},
    {id:'repairs',name:'Repairs',icon:FiTool,color:'#6b7684',description:'Track items brought in for repair, from intake to hand back.',items:['Job cards','Repair reports','Repair settings']},
  ]},
  {name:'Insight & control',text:'See the whole business and decide who can do what.',modules:[
    {id:'reports',name:'Reports',icon:FiBarChart2,color:'#7268b8',description:'Ready-made reports and charts for every part of the business.',items:['Reports','Charts & insights','Dashboard']},
    {id:'admin',name:'Administration',icon:FiSettings,color:'#667682',description:'Branches, users, what each person can do, and company settings.',items:['Branches','Users','Roles & permissions','Settings','Audit log','Alerts']},
  ]},
];
export const oneModules = oneGroups.flatMap(group=>group.modules);
// Sample access for the demo. In the real system each role is set under Roles & permissions.
export const oneRoles = {
  'Administrator':oneModules.map(m=>m.id),
  'Top Management':oneModules.map(m=>m.id).filter(id=>id!=='admin'),
  'Branch Manager':['sales','pos','customers','crm','inventory','warehouse','delivery','hr','communication','reports'],
  'Cashier':['pos','communication'],
  'Accountant':['customers','vendors','finance','budgeting','easypay','communication','reports'],
  'Stock Manager':['purchasing','inventory','warehouse','communication'],
  'Storekeeper':['inventory','warehouse','communication'],
  'Factory Manager':['inventory','warehouse','manufacturing','costing','communication'],
  'Factory Supervisor':['purchasing','manufacturing','communication'],
  'HR Manager':['hr','communication','reports'],
};
export const oneBranches=['All branches','Head Office','Showroom 1 - City Centre','Factory'];

// Detailed screens were not supplied; these records illustrate each workflow only.
const samples={
 sales:{columns:['Reference','Customer','Total (LKR)','Status'],rows:[['SO-1001','Sample customer A','18500','Completed'],['SO-1002','Sample customer B','24750','Pending'],['SO-1003','Sample customer C','9800','Draft']]},
 pos:{columns:['Bill','Cashier','Total (LKR)','Payment'],rows:[['BILL-201','Sample cashier A','4500','Cash'],['BILL-202','Sample cashier A','12800','Card'],['BILL-203','Sample cashier B','2950','Voucher']]},
 customers:{columns:['Customer','Type','Balance (LKR)','Credit limit (LKR)'],rows:[['Sample customer A','Retail','0','50000'],['Sample customer B','Wholesale','84500','250000'],['Sample customer C','Retail','12600','50000']]},
 distributor:{columns:['Reference','Shop','Total (LKR)','Status'],rows:[['DO-001','Sample shop A','32500','Dispatched'],['DO-002','Sample shop B','18400','To load'],['DO-003','Sample shop C','27900','Settled']]},
 vendors:{columns:['Supplier','Category','Balance (LKR)','Status'],rows:[['Sample supplier A','Materials','45000','Active'],['Sample supplier B','Packaging','12000','Active'],['Sample supplier C','Transport','0','Active']]},
 warehouse:{columns:['Reference','Product','Store','Quantity'],rows:[['WH-001','Classic dining chair','Finished goods','42'],['WH-002','Oak board','Raw materials','160'],['WH-003','Storage cabinet','Showroom store','6']]},
 budgeting:{columns:['Department','Budget (LKR)','Actual (LKR)','Status'],rows:[['Sales','450000','412000','On track'],['Operations','620000','655000','Over budget'],['Marketing','180000','96000','On track']]},
 easypay:{columns:['Agreement','Customer','Instalment (LKR)','Status'],rows:[['EP-001','Sample customer A','6500','Paid'],['EP-002','Sample customer B','8200','Due today'],['EP-003','Sample customer C','5400','In arrears']]},
 microfinance:{columns:['Member','Group','Centre','Status'],rows:[['Sample member A','Group 1','Centre A','Active'],['Sample member B','Group 1','Centre A','Active'],['Sample member C','Group 2','Centre B','Pending']]},
 projects:{columns:['Project','Client','Lead','Status'],rows:[['Showroom fit-out','Sample client A','Sample lead A','In progress'],['Office furniture','Sample client B','Sample lead B','Planned'],['Store refresh','Sample client C','Sample lead A','Completed']]},
 communication:{columns:['Conversation','Channel','Assigned to','Status'],rows:[['Delivery date question','Customer inbox','Sample cashier A','Open'],['Stock count plan','Team chat','Operations','Open'],['Price request','Customer inbox','Sales','Answered']]},
 restaurant:{columns:['Table','Order','Total (LKR)','Status'],rows:[['Table 1','2 rice and curry','1900','In the kitchen'],['Table 4','1 fried rice','850','Served'],['Table 6','3 kottu','3450','Bill printed']]},
 hotel:{columns:['Room','Guest','Stay','Status'],rows:[['101','Sample guest A','2 nights','Checked in'],['104','Sample guest B','1 night','Arriving today'],['202','Sample guest C','3 nights','Checked out']]},
 hospital:{columns:['Token','Patient','Department','Status'],rows:[['A-01','Sample patient A','OPD','With doctor'],['A-02','Sample patient B','OPD','Waiting'],['A-03','Sample patient C','Laboratory','Completed']]},
 booking:{columns:['Time','Client','Service','Status'],rows:[['09:00','Sample client A','Studio session','Confirmed'],['11:30','Sample client B','Consultation','Pending'],['15:00','Sample client C','Training','Confirmed']]},
 repairs:{columns:['Job card','Item','Problem','Status'],rows:[['JC-001','Office chair','Gas lift','In repair'],['JC-002','Recliner','Motor','Waiting for part'],['JC-003','Side table','Loose leg','Ready to hand back']]},
 manufacturing:{columns:['Reference','Product','Quantity','Status'],rows:[['MO-001','Classic dining chair','24','In progress'],['MO-002','Oak side table','12','Planned'],['MO-003','Storage cabinet','8','Completed']]},
 inventory:{columns:['Product','SKU','On hand','Status'],rows:[['Classic dining chair','WP-001','42','In stock'],['Oak side table','WP-002','4','Low stock'],['Storage cabinet','WP-003','18','In stock']]},
 costing:{columns:['Product','Materials (LKR)','Labour (LKR)','Total (LKR)'],rows:[['Classic dining chair','6500','2200','8700'],['Oak side table','8200','2800','11000'],['Storage cabinet','16500','4200','20700']]},
 crm:{columns:['Customer','Tier','Points','Status'],rows:[['Sample customer A','Gold','420','Active'],['Sample customer B','Silver','180','Active'],['Sample customer C','Bronze','60','Active']]},
 hr:{columns:['Employee','Department','Position','Status'],rows:[['Sample employee A','Sales','Sales executive','Active'],['Sample employee B','Operations','Warehouse lead','Active'],['Sample employee C','Finance','Accountant','On leave']]},
 finance:{columns:['Reference','Description','Amount (LKR)','Status'],rows:[['FIN-001','Showroom rent','65000','Recorded'],['FIN-002','Customer payment','24750','Received'],['FIN-003','Utilities','12500','Pending']]},
 purchasing:{columns:['Reference','Supplier','Total (LKR)','Status'],rows:[['PO-001','Sample supplier A','120000','Received'],['PO-002','Sample supplier B','84500','Pending'],['PO-003','Sample supplier C','56000','Draft']]},
 delivery:{columns:['Reference','Vehicle','Destination','Status'],rows:[['DEL-001','Sample van A','City Centre','Dispatched'],['DEL-002','Sample van B','Head Office','Planned'],['DEL-003','Sample van A','Factory','Delivered']]},
 marketing:{columns:['Campaign','Audience','Channel','Status'],rows:[['New collection','Returning customers','Email','Draft'],['Weekend offers','Local shoppers','Social','Scheduled'],['Customer rewards','Loyalty members','Email','Completed']]},
 reports:{columns:['Report','Period','Scope','Status'],rows:[['Sales summary','This month','All branches','Available'],['Stock overview','Current','Factory','Available'],['Financial summary','This month','Head Office','Available']]},
 admin:{columns:['Name','Type','Access','Status'],rows:[['Head Office','Branch','Administrator','Active'],['Showroom team','User group','Branch Manager','Active'],['Stock notification','Alert','Operations','Enabled']]},
};
const workspaceSamples={
  'Recipes':{columns:['Recipe','Product','Version','Status'],rows:[['Chair assembly','Classic dining chair','1.2','Active'],['Table assembly','Oak side table','1.0','Active'],['Cabinet assembly','Storage cabinet','2.0','Draft']]},
  'Stock ledger':{columns:['Reference','Product','Movement','Quantity'],rows:[['STK-001','Classic dining chair','Received','24'],['STK-002','Oak side table','Sold','2'],['STK-003','Storage cabinet','Transferred','6']]},
  'Transfers':{columns:['Reference','Product','Destination','Quantity'],rows:[['TR-001','Classic dining chair','City Centre','12'],['TR-002','Oak side table','Head Office','4'],['TR-003','Storage cabinet','Factory','6']]},
  'Stock adjustments':{columns:['Reference','Product','Reason','Quantity'],rows:[['ADJ-001','Classic dining chair','Count correction','2'],['ADJ-002','Oak side table','Returned stock','1'],['ADJ-003','Storage cabinet','Count correction','3']]},
  'Categories':{columns:['Category','Description','Status'],rows:[['Seating','Chairs and stools','Active'],['Tables','Dining and side tables','Active'],['Storage','Cabinets and shelves','Active']]},
  'Units':{columns:['Unit','Symbol','Description'],rows:[['Each','ea','Individual product'],['Kilogram','kg','Material weight'],['Metre','m','Material length']]},
  'Warehouses':{columns:['Warehouse','Location','Status'],rows:[['Main warehouse','Head Office','Active'],['Showroom stockroom','City Centre','Active'],['Raw-material store','Factory','Active']]},
  'Loyalty tiers':{columns:['Tier','Minimum points','Benefit','Status'],rows:[['Bronze','0','Member rewards','Active'],['Silver','100','Silver rewards','Active'],['Gold','300','Gold rewards','Active']]},
  'Loyalty rewards':{columns:['Reward','Points','Description','Status'],rows:[['Member voucher','100','Sample store voucher','Available'],['Delivery reward','200','Sample delivery benefit','Available'],['Gold voucher','400','Sample premium voucher','Draft']]},
  'Attendance & leave':{columns:['Employee','Date','Clock in','Status'],rows:[['Sample employee A','2026-11-02','08:30','Present'],['Sample employee B','2026-11-02','08:45','Present'],['Sample employee C','2026-11-02','—','Absent']]},
  'Payroll':{columns:['Employee','Period','Gross (LKR)','Status'],rows:[['Sample employee A','November','65000','Draft'],['Sample employee B','November','82000','Draft'],['Sample employee C','November','95000','Reviewed']]},
  'Commissions':{columns:['Employee','Period','Amount (LKR)','Status'],rows:[['Sample employee A','November','4200','Draft'],['Sample employee B','November','5600','Reviewed'],['Sample employee C','November','3100','Draft']]},
  'Commission rules':{columns:['Rule','Basis','Rate','Status'],rows:[['Standard sales','Net sales','2%','Active'],['Collection bonus','Collected sales','1%','Active'],['Campaign reward','Selected products','3%','Draft']]},
  'Departments':{columns:['Department','Lead','Status'],rows:[['Sales','Sample lead A','Active'],['Operations','Sample lead B','Active'],['Finance','Sample lead C','Active']]},
  'Expense categories':{columns:['Category','Description','Status'],rows:[['Rent','Property expenses','Active'],['Utilities','Electricity and water','Active'],['Transport','Business travel','Active']]},
  'Vehicles':{columns:['Vehicle','Type','Assigned team','Status'],rows:[['Sample van A','Delivery van','City Centre','Available'],['Sample van B','Delivery van','Head Office','In use'],['Sample truck C','Truck','Factory','Available']]},
  'Fuel & maintenance':{columns:['Vehicle','Entry','Amount (LKR)','Status'],rows:[['Sample van A','Fuel','12500','Recorded'],['Sample van B','Service','18500','Scheduled'],['Sample truck C','Fuel','24000','Recorded']]},
  'Branches':{columns:['Branch','Type','Location','Status'],rows:[['Head Office','Office','Main office','Active'],['City Centre','Showroom','City Centre','Active'],['Factory','Factory','Factory','Active']]},
  'Users':{columns:['User','Role','Branch access','Status'],rows:[['Sample administrator','Administrator','All branches','Active'],['Sample manager','Branch Manager','City Centre','Active'],['Sample cashier','Cashier','City Centre','Active']]},
  'Roles & permissions':{columns:['Role','Scope','Access summary','Status'],rows:[['Administrator','All branches','Business administration','Active'],['Branch Manager','Assigned branch','Branch operations','Active'],['Cashier','Assigned branch','Sales workspace','Active']]},
  'Settings':{columns:['Setting','Value','Scope'],rows:[['Currency','LKR','Business'],['Default branch','Head Office','Workspace'],['Time zone','Asia/Colombo','Business']]},
  'Audit log':{columns:['Event','Sample user','Date','Result'],rows:[['Stock record updated','Sample manager','2026-11-02','Recorded'],['Report exported','Sample accountant','2026-11-02','Recorded'],['Role reviewed','Sample administrator','2026-11-02','Recorded']]},
  'Alerts':{columns:['Alert','Area','Priority','Status'],rows:[['Low stock: oak side table','Inventory','Medium','Open'],['Pending supplier bill','Vendors','Medium','Open'],['Payroll review due','HR and Payroll','High','Open']]},
};
export function oneSample(moduleId,workspace) {
  const shared={Settings:'admin',Alerts:'admin',Departments:'inventory',Categories:'inventory'}[workspace];
  const base=(!shared||shared===moduleId)&&workspaceSamples[workspace]||samples[moduleId];
  return {columns:base.columns,rows:base.rows.map((values,index)=>({id:`${moduleId}-${workspace}-${index}`,branch:oneBranches[1+index%3],values:[...values]}))};
}
