const fs=require('fs');
const path=require('path');
const SRC=process.argv[2]||process.env.PLANNER_SRC||'finance-planner.html';
const html=fs.readFileSync(SRC,'utf8');

/* Real labels and the terms that must never reach the demo live in an
   untracked map beside the repo root, so this script stays publishable. */
const MAP_PATH=process.env.DEMO_MAP||path.join(__dirname,'..','demo-map.local.json');
let MAP={renames:{},forbidden:[]};
if(fs.existsSync(MAP_PATH)) MAP={...MAP,...JSON.parse(fs.readFileSync(MAP_PATH,'utf8'))};
else console.warn('WARNING: no '+path.basename(MAP_PATH)+' found — the leak guard checks only for keys and the database address.');
const stop=msg=>{console.error('ABORTED — '+msg+' Nothing was written.');process.exit(1);};

/* The app is loaded under Node by the tests' own harness (see _app.js), with
   the database off. It hands back the plan's defaults, and the functions the
   paystubs below are dated, priced and checked with. */
const X=require('./_app')(['DEFAULTS','today','rulePaydays','rateRuns','runAt','person','withYear','propTaxOf','giftsTotal']);
const LIVE=X.DEFAULTS;
const D=JSON.parse(JSON.stringify(LIVE));

/* Every field of the live plan is either replaced below with fictional
   figures or is structure and statute that hold for any household. A field
   added to the live plan since is neither until someone decides which, so the
   build stops rather than carry it through with the household's own value. */
const KEEP=['dataVersion','cardsRev','irsLimit','miscPct','caps'];
const SET=['updated','dismissedAlerts','iraTotal','people','prov','fixed','invest','savings','notes','tax','propTaxBills','cards','cardUse','cardOffers','nw','years'];
const unknown=Object.keys(LIVE).filter(k=>!KEEP.includes(k)&&!SET.includes(k));
if(unknown.length) stop('the live plan has fields this build does not know: '+unknown.join(', ')+'. Give each a fictional value below, or add it to KEEP if it holds nothing real.');

/* ---- people ---- */
// Replaced wholesale, and every paystub field is set: a missing field renders
// as "undefined" in its input cell.
//
// Each person is paid on a calendar of their own, written into PAY_RULES
// below: Alex semi-monthly on the 5th and 20th, Jordan every second Friday.
// With a calendar the app counts the paychecks left from a stub's pay date,
// and rolls the stub forward through the paydays since, so the demo stays
// current for the rest of the year it was built in.
const RULES={
  alex:  {kind:"monthly", days:[5, 20]},
  jordan:{kind:"biweekly", anchor:"2026-01-09"}
};
// The paystubs are made for the day the demo is built: each is the stub of
// the person's latest payday by then, in the year the plan is for, entered
// the day after. Its year-to-date columns are added up paycheck by paycheck,
// at the rate in force on each payday and rounded to the cent the way payroll
// rounds them, so they always agree with the pay date and the paystub check
// has nothing to flag. Someone with no payday yet that year has a blank stub,
// as everyone does when a year opens.
const TODAY=X.today(), YEAR=LIVE.tax.params.year;
const asOf=TODAY<`${YEAR}-12-31`?TODAY:`${YEAR}-12-31`;
const cents=x=>Math.round(x*100)/100;
const addDays=(iso,n)=>new Date(Date.parse(iso+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const nextDay=iso=>addDays(iso,1);
// Everything else with a date on it is of that day too. A payment or a gift
// dated later hasn't been made yet, and a figure carries the day it was last
// checked: checked(5) is five days before, off a statement unless it says.
const made=iso=>iso<=asOf?iso:"";
const checked=(on,source="statement")=>({source,verified_at:typeof on==='number'?addDays(asOf,-on):on<=asOf?on:asOf});
// Withholding is the stub's four lines: federal and California as a share of
// taxable pay, FICA at 7.65% of gross (6.2% Social Security and 1.45%
// Medicare; neither person reaches the wage base) and CA SDI at 1.3%, which
// has no cap. A bonus is withheld at the supplemental rates on the record.
const FICA=0.0765, SDI=0.013;
function stubbed(p, share){
  const days=X.rulePaydays(RULES[p.key], YEAR), past=days.filter(d=>d<=asOf);
  const runs=X.rateRuns({...p, payRule:RULES[p.key]}, YEAR, days.length);
  // Paycheck k of the year, as payroll pays it
  const check=k=>{
    const gross=cents(X.runAt(runs,k).annual/p.paychecks), pre=cents(gross*p.pre401k), taxable=gross-pre-p.otherPre;
    return {gross, pre, fed:cents(taxable*share.fed), ca:cents(taxable*share.ca), fica:cents(gross*FICA), sdi:cents(gross*SDI)};
  };
  const own=check(Math.max(1, past.length));
  const per={fedPer:own.fed, caPer:own.ca, ficaPer:own.fica, sdiPer:own.sdi};
  if(!past.length) return {...p, ...per, grossPer:0, ytdGross:0, ytdFed:0, ytdCA:0, ytdFica:0, ytdSdi:0, ytd401k:0,
    bonusLeft:p.bonus, stubUpdated:"", stubPayDate:""};
  const ytd={gross:0, pre:0, fed:0, ca:0, fica:0, sdi:0};
  for(let k=1;k<=past.length;k++){ const c=check(k); for(const f in ytd) ytd[f]+=c[f]; }
  const bonus=p.bonus-p.bonusLeft, payDate=past[past.length-1];
  return {...p, ...per, grossPer:own.gross,
    ytdGross:cents(ytd.gross+bonus), ytd401k:cents(ytd.pre+bonus*p.pre401k),
    ytdFed:cents(ytd.fed+bonus*p.bonusFedRate), ytdCA:cents(ytd.ca+bonus*p.bonusCARate),
    ytdFica:cents(ytd.fica+bonus*FICA), ytdSdi:cents(ytd.sdi+bonus*SDI),
    stubPayDate:payDate,
    stubUpdated:nextDay(payDate)<TODAY?nextDay(payDate):TODAY};
}
// Alex: one rate all year, and 17% to the 401k, which reaches the IRS limit
// before the year is out, so payroll stops there; the bonus is still to come.
// Jordan: a raise from the first payday in April, and 16% to the 401k, a few
// hundred dollars short of the limit for the recommender to work on; the
// bonus is already paid, so it sits inside the year-to-date columns. Jordan's
// CA SDI line goes to the employer's own voluntary plan, which the federal
// return doesn't count as a state tax.
const april=X.rulePaydays(RULES.jordan, YEAR).find(d=>d>=`${YEAR}-04-01`);
D.people=[
  stubbed({key:"alex",name:"Alex",rates:[{annual:142000,from:""}],bonus:10000,paychecks:24,variablePay:false,
    pre401k:0.17,post401k:0,otherPre:5.20,otherPost:8.00,
    bonusFedRate:0.22,bonusCARate:0.1023,bonusLeft:10000}, {fed:0.17, ca:0.06}),
  stubbed({key:"jordan",name:"Jordan",rates:[{annual:128000,from:""},{annual:136000,from:april}],bonus:15000,paychecks:26,variablePay:false,
    sdiPlan:"voluntary",pre401k:0.16,post401k:0,otherPre:14.00,otherPost:11.50,
    bonusFedRate:0.22,bonusCARate:0.1023,bonusLeft:0}, {fed:0.168, ca:0.063})
];
const lacking=Object.keys(LIVE.people[0]).filter(k=>D.people.some(p=>!(k in p)));
if(lacking.length) stop('the live paystub has fields the demo people lack: '+lacking.join(', ')+'. A missing field renders as "undefined"; give each person a figure.');
// The app's own paystub check, run on the stubs as built: the paychecks left
// are worked out from the pay date, and nothing about a stub disagrees with
// itself or with the pay rates.
for(const p of D.people){
  const P=X.withYear(YEAR, ()=>X.person({...p, payRule:RULES[p.key]}));
  if(!P) stop('the live file has no full plan for '+YEAR+' to check the paystubs against.');
  const bad=[];
  if(p.stubPayDate && !P.stub.derived) bad.push('the paychecks left are not worked out from its pay date');
  if(P.stub.issue) bad.push('the paystub check finds it '+P.stub.issue);
  if(P.sdiGap) bad.push('it has no CA SDI');
  if(P.dataGap) bad.push('its 401k year to date is $0');
  if(bad.length) stop(p.name+"'s paystub fails the app's own check: "+bad.join('; ')+'.');
}
D.notes={salary:"Annualized from gross per paycheck on the latest paystub",bonus:"",
  paychecks:"24 semi-monthly · 26 bi-weekly",pre401k:"Use the recommender below",
  post401k:"Mega-backdoor, if the plan allows in-plan Roth conversion",
  otherPre:"Per paycheck",otherPost:"Per paycheck"};
const noteNew=Object.keys(LIVE.notes).filter(k=>!(k in D.notes));
if(noteNew.length) stop('the live plan has notes this build does not replace: '+noteNew.join(', ')+'.');

/* ---- property-tax bills ---- */
// A bill runs July to June in two installments, so a year pays the second half
// of one and the first half of the next. The fall bill arrives in October. The
// year's property tax, and the spending plan's line for it, are read off the
// bills: the app says so when two tabs disagree about the same figure.
const two=y=>String(y%100).padStart(2,'0');
const bill=(y,half,paid1,paid2)=>({label:`${y}-${two(y+1)} regular`,kind:"regular",installments:[
  {due:`${y}-12-10`,  amount:half,paid:made(`${y}-12-${paid1}`)},
  {due:`${y+1}-04-10`,amount:half,paid:made(`${y+1}-04-${paid2}`)}],...checked(`${y}-10-14`)});
D.propTaxBills=[bill(YEAR-1,3529.41,"04","03"),bill(YEAR,3600,"03","02")].filter(b=>asOf>=b.installments[0].due.slice(0,4)+'-10-14');
const yearlyBill=Math.round(D.propTaxBills.at(-1).installments.reduce((t,i)=>t+i.amount,0));

/* ---- spending: the same groups, a generic household ---- */
// Replaced whole, not renamed line by line: the real list is one household's
// actual subscriptions. A demo anyone can pick up carries none of that. Lines
// carry no notes: the app doesn't show one.
D.fixed=[
  {g:"Housing",       n:"Mortgage + interest",  a:2850, c:"m"},
  {g:"Housing",       n:"HOA",                  a:320,  c:"m"},
  {g:"Housing",       n:"Property tax",         a:yearlyBill, c:"y"},
  {g:"Utilities",     n:"Electricity + gas",    a:240,  c:"m"},
  {g:"Utilities",     n:"Water + sewer",        a:65,   c:"m"},
  {g:"Utilities",     n:"Trash",                a:28,   c:"m"},
  {g:"Utilities",     n:"Internet",             a:70,   c:"m"},
  {g:"Utilities",     n:"Mobile phones",        a:90,   c:"m"},
  {g:"Insurance",     n:"Auto",                 a:2400, c:"y"},
  {g:"Insurance",     n:"Home",                 a:1200, c:"y"},
  {g:"Insurance",     n:"Umbrella",             a:600,  c:"y"},
  {g:"Loans & living",n:"Car loan",             a:410,  c:"m"},
  {g:"Loans & living",n:"Groceries",            a:750,  c:"m"},
  {g:"Subscriptions", n:"Streaming bundle",     a:32,   c:"m"},
  {g:"Subscriptions", n:"Music",                a:11,   c:"m"},
  {g:"Subscriptions", n:"Cloud storage",        a:10,   c:"m"},
  {g:"Subscriptions", n:"Warehouse club",       a:65,   c:"y"},
  {g:"Subscriptions", n:"News",                 a:0,    c:"m"},
  {g:"Subscriptions", n:"Gym",                  a:45,   c:"m"}
];
D.invest=[{n:"Brokerage — automatic transfer",a:2200,c:"m"},{n:"Other",a:0,c:"m"}];
D.savings=[{n:"Travel fund",a:600,c:"m"}];
D.iraTotal=15000;

/* ---- tax ---- */
// Wages, 401k and withholding are the income plan's; the tax tab reads them
// from the paystubs above rather than holding its own copy. Only the
// statutory parameters are kept from the live file.
//
// Donations: two trips with things to give away and four gifts of money, so
// there are enough of them for the list to fold by the day.
const gift=(date,item,amount,basis)=>({date:`${YEAR}-${date}`,item,amount,basis:basis||"receipt",...(basis?{}:{cash:true})});
const gifts=[
  gift("02-21","Camping tent, four-person",54,"guide"),
  gift("02-21","Dining chairs, set of four",60,"guide"),
  gift("02-21","Stand mixer",45,"estimate"),
  gift("04-18","Food bank",600),
  gift("08-15","Bicycle",85,"guide"),
  gift("08-15","Garden tools",45,"guide"),
  gift("08-15","Board games, six",24,"estimate"),
  gift("10-09","Public radio",240),
  gift("12-01","Animal shelter",500),
  gift("12-01","Food bank",600)
].filter(g=>made(g.date));
// Two estimated payments to California, sent on time; none to the IRS. The
// mortgage's interest goes out with the payment on the 1st of each month, and
// the license fee with the car's registration in September.
const caSent=[[900,`${YEAR}-04-13`],[1200,`${YEAR}-06-12`]].filter(([,on])=>made(on));
const four=(l,none)=>[0,1,2,3].map(i=>i in l?l[i]:none);
const registered=`${YEAR}-09-18`;
D.tax={
  interest:640,ordDiv:6800,qualDiv:4100,usGovDiv:900,
  accounts:[{n:"Brokerage A",a:18400,...checked(4)},{n:"Brokerage B",a:-2600,...checked(44)},{n:"Crypto",a:-4100,...checked(4)},
            {n:"Staking rewards",a:310,kind:"ordinary",...checked(4)}],
  ltPortion:6000,propTax:X.propTaxOf(YEAR,D.propTaxBills),
  mortInterest:21000,mortInterestPaid:cents(21000*+asOf.slice(5,7)/12),
  vlf:420,vlfPaid:made(registered)?420:null,vlfDue:registered,
  charitable:X.giftsTotal({gifts})||0,gifts,
  fedPmts:[0,0,0,0],caPmts:four(caSent.map(([a])=>a),0),
  fedPmtDates:["","","",""],caPmtDates:four(caSent.map(([,on])=>on),""),
  priorFed:48200,priorCA:19300,
  scenAmount:-10000,scenTerm:"ST",
  params:D.tax.params};
const taxNew=Object.keys(LIVE.tax).filter(k=>!(k in D.tax));
if(taxNew.length) stop('the live tax plan has fields this build does not replace: '+taxNew.join(', ')+'.');
// Where each figure typed on the tax tab came from, and when it was last
// checked. One gains account above and one balance below are more than a month
// old, so the demo shows what the app does about a figure gone stale.
D.prov={};
for(const f of ['interest','ordDiv','qualDiv','usGovDiv','ltPortion']) D.prov['tax.'+f]=checked(4);
for(const f of ['mortInterest','mortInterestPaid']) D.prov['tax.'+f]=checked(21);
D.prov['tax.vlf']=checked(`${YEAR}-08-20`);
if(D.tax.vlfPaid!==null) D.prov['tax.vlfPaid']=checked(registered);
for(const f of ['priorFed','priorCA']) D.prov['tax.'+f]=checked(`${YEAR}-04-08`);
if(gifts.length) D.prov['tax.charitable']=checked(gifts.at(-1).date,'manual');
caSent.forEach(([,on],i)=>{D.prov['caPmts.'+i]=checked(on);});
D.dismissedAlerts={};

/* ---- net worth ---- */
D.nw={};
D.nw.assets=[{n:"Home",note:"",a:640000,...checked(97,'estimate')},{n:"Land & other real estate",note:"",a:0},
 {n:"Cryptocurrency",note:"",a:8000,...checked(4)},{n:"Jewelry & collectibles",note:"",a:12000,...checked(160,'manual')},
 {n:"Cars",note:"",a:34000,...checked(97,'estimate')}];
D.nw.cash=[{n:"Cash",note:"",a:500,...checked(9,'manual')},{n:"Checking",note:"",a:8200,...checked(4)},{n:"Savings",note:"High-yield",a:26000,...checked(4)},
 {n:"Roth IRA — Alex",note:"",a:41000,...checked(9)},{n:"401k — Alex",note:"",a:88000,...checked(9)},
 {n:"Roth IRA — Jordan",note:"",a:33000,...checked(9)},{n:"401k — Jordan",note:"",a:71000,...checked(41)},
 {n:"Brokerage",note:"Joint",a:186000,...checked(4)}];
D.nw.debt=[{n:"Mortgage",note:"",a:498000,...checked(21)},{n:"Auto loan",note:"",a:16500,...checked(9)},
 {n:"Credit cards",note:"Statement balances",a:3200,...checked(4)},
 {n:"Federal estimated tax",note:"",a:0},{n:"State estimated tax",note:"",a:0}];
const total=D.nw.assets.concat(D.nw.cash).reduce((t,x)=>t+x.a,0)-D.nw.debt.reduce((t,x)=>t+x.a,0);
// A plausible upward drift, logged every four weeks from January 2024 to the
// day the demo is built, and scaled to arrive at the computed total
const START="2024-01-15", steps=Math.floor((Date.parse(TODAY)-Date.parse(START))/(28*864e5));
const drift=[1];
for(let i=1;i<=steps;i++) drift.push(drift[i-1]*(1+0.011+Math.sin(i*1.7)*0.016));
D.nw.history=drift.map((v,i)=>[addDays(START,i*28), Math.round(total*v/drift[steps]/100)*100]);
D.nw.history[steps]=[TODAY, total];
const nwNew=Object.keys(LIVE.nw).filter(k=>!(k in D.nw));
if(nwNew.length) stop('the live net worth has fields this build does not replace: '+nwNew.join(', ')+'.');

/* ---- earlier years: only the return as filed ---- */
// The years before the plan began carry six figures off the 1040 and the
// state returns. They feed the tax tab's History; 2025's taxes are the
// safe-harbor figures the tax tab measures this year against.
D.years={
  2024:{filed:{income:251000,st:9000,lt:15000,deductions:44800,fedTax:41300,stateTax:16900}},
  2025:{filed:{income:289000,st:14000,lt:22000,deductions:50600,fedTax:48200,stateTax:19300}}
};

/* ---- cards: a fictional wallet that exercises every credit period ---- */
D.cards=[
  {id:"travel", name:"Voyager Card", issuer:"Meridian Bank", fee:550, auFee:175, theme:"silver",
   reset:"Calendar year", offers:true, credits:[
     {n:"Rideshare credit",  amt:15,  period:"monthly",   dec:35, note:"Expires end of each month; $35 in December"},
     {n:"Streaming credit",  amt:20,  period:"monthly",   note:"Eligible services only"},
     {n:"Airline incidentals", amt:200, period:"annual",  note:"One airline, chosen each January"},
     {n:"Hotel credit",      amt:200, period:"semi",      note:"Prepaid stays of two nights or more"},
     {n:"Lounge day passes", amt:50,  period:"quarterly", note:"Two passes per quarter"}
   ]},
  {id:"dining", name:"Table Rewards", issuer:"Meridian Bank", fee:95, theme:"navy",
   reset:"Anniversary — March", offers:true, credits:[
     {n:"Dining credit",     amt:10,  period:"monthly",   note:"Restaurant charges only"},
     {n:"Grocery delivery",  amt:120, period:"annual",    basis:"anniversary", note:"Anniversary year"}
   ]},
  {id:"cash", name:"Everyday Cash", issuer:"Northgate Credit Union", fee:0, theme:"crimson", credits:[],
   flat:"3% groceries, 2% gas and transit, 1% elsewhere"},
  {id:"store", name:"Warehouse Club Card", issuer:"Northgate Credit Union", fee:0, theme:"ink", credits:[],
   flat:"4% gas, 2% at the club, 1% elsewhere", flatNote:"Fee covered by club membership"}
];
D.cardOffers={travel:[],dining:[]};
D.cardUse={};
D.updated=TODAY;
// dataVersion stays the live file's. A plan older than the current version
// has its paystubs restated from these defaults on every load, with a notice
// saying so — which a demo stamped with a low version would show every time.

/* ---- write the demo build ---- */
// A replacement whose target has moved is a silent no-op, and some of these
// are what keep real data out. Every one must land or nothing is written.
const must=(re,to,what)=>{
  if(!(typeof re==='string'?out.includes(re):re.test(out)))
    stop('could not find '+what+' in '+SRC+'. makedemo.js needs updating for the new source.');
  out=out.replace(re,to);
};
let out=html;
const s=out.indexOf('const DEFAULTS = {');
// the object literal terminates at a "};" sitting in column 0
const e=out.indexOf('\n};\n', s)+4;
out=out.slice(0,s)+'const DEFAULTS = '+JSON.stringify(D,null,2)+';\n'+out.slice(e);
must('const KEY = "finplan.v2";','const KEY = "finplan.demo";','the storage key');
// Blank the Supabase config — the app falls back to browser-only storage,
// which is what a public demo should do. Never ship the project URL or key.
// With no database there is no one to sign in, so the Agent API's Settings
// entry, which needs a signed-in account, never shows either.
must(/const SUPABASE_URL\s*=\s*"[^"]*";/,'const SUPABASE_URL      = "";','SUPABASE_URL');
must(/const SUPABASE_ANON_KEY\s*=\s*"[^"]*";/,'const SUPABASE_ANON_KEY = "";','SUPABASE_ANON_KEY');
// card art belongs to the issuers — the styled fallbacks ship instead
must(/const CARD_IMG = \{[\s\S]*?\n\}/,'const CARD_IMG = {}','CARD_IMG');
// The gains table the net worth tab carried before years were tracked is a
// literal in the code, not part of DEFAULTS, and it holds real figures. The
// demo's earlier years come from D.years above, so it is never needed.
must(/const LEGACY_GAINS = \{[\s\S]*?\};\n/,'const LEGACY_GAINS = null;\n','LEGACY_GAINS');
// The live file knows its two employers' real pay calendars, keyed by the
// household's own names. The table is replaced, with the comment that
// describes them, by the demo people's calendars from RULES above.
const js=v=>Array.isArray(v)?'['+v.map(js).join(', ')+']'
  :v&&typeof v==='object'?'{'+Object.entries(v).map(([k,x])=>k+':'+js(x)).join(', ')+'}':JSON.stringify(v);
must(/\/\* ---- The two employers' real pay schedules[\s\S]*?\nconst PAY_RULES = \{[\s\S]*?\n\};\n/,
`/* ---- Known pay schedules ------------------------------------------------
   The count above approximates a schedule from the number of paychecks a
   year. Where an employer's actual schedule is known it replaces the
   approximation, and because its paydays are real calendar dates the plan
   can also count the paydays that have landed since a stub was taken, which
   is what lets a stub roll forward (see person()). A rule is either
   {kind:"monthly", days:[5, 20]}, paid on those days of every month — a
   payday on a Saturday pays the Friday, on a Sunday the Monday — or
   {kind:"biweekly", anchor:"YYYY-MM-DD"}, every second week from a known
   payday. Either way a payday on a holiday pays the day before, which for
   January 1 is in the year before. Keep a monthly day to the 28th or before:
   a later one doesn't come round every month. A person's own payRule field,
   if one is ever set on their record, wins over this table. The demo's two
   people are paid one way each. */
const PAY_RULES = {
${Object.entries(RULES).map(([k,r])=>`  ${k}: ${js(r)}`).join(',\n')}
};
`,'the pay schedules');
// The live file once brought a saved plan's cards into line with a change of
// roster, naming the cards closed and opened. The demo's wallet has never
// changed, so the step is a no-op here and names nothing.
must(/\n  \/\/ The cards held are kept whole from the saved plan[\s\S]*?\n  if\(ROSTERED\)\{\n[\s\S]*?\n  \}\n/,
`
  // The demo's wallet has never changed, so there is no roster to bring into
  // line on load: nothing is closed and nothing is added.
  const closed = [];
  ROSTERED = false;
  out.cardsRev = DEFAULTS.cardsRev;
`,'the card roster update');
// A spending line's icon is read off its name, and the live patterns name the
// household's own brands. The demo's lines need only the generic words.
must(/const itemIcon = it => [\s\S]*?: groupIcon\(it\.g \|\| ""\);\n/,
`const itemIcon = it => /\\bcar\\b|auto|vehicle/i.test(it.n) ? "car"
  : /grocer|food/i.test(it.n) ? "cart"
  : groupIcon(it.g || "");
`,'the line icon patterns');
// The comment on dismissed alerts quotes one with a figure in it. This one is made up.
must(/(so dismissing ")\$[\d,.]+( past the max")/,'$1$$150$2','the example of a dismissed alert');
// The Agent API panel's suggested key name is the household's own assistant
must(/(id="apiName" value=")[^"]*(")/,'$1Assistant$2','the Agent API key name');
must(/(getElementById\("apiName"\)\.value\.trim\(\) \|\| ")[^"]*(")/,'$1Assistant$2','the Agent API key name fallback');
// The styled fallbacks are named after the real cards. The demo keeps four of
// the gradients under neutral names and drops the rest of the block.
const THEME={platinum:"silver",chase:"navy",boa:"crimson",capone:"ink"};
out=out.split('\n').filter(l=>!/\.theme-[a-z]+/.test(l) || Object.keys(THEME).some(k=>l.includes('.theme-'+k+'{')||l.includes('.theme-'+k+' ')))
  .map(l=>l.replace(/\.theme-([a-z]+)/g,(m,k)=>'.theme-'+(THEME[k]||k))).join('\n');
must('<title>Financial Plan</title>','<title>Financial Plan — Demo</title>','the page title');
must('<span class="wm-thin">Plan</span>','<span class="wm-thin">Plan</span><span class="demoflag">Demo data</span>','the wordmark');
// The flag sits in the masthead, which keeps its dark ink in both themes, so
// it takes the masthead's own colours — its muted tone as the fill, the
// masthead as the lettering — in the pill shape of the sync light beside it.
// On a phone the brand and the sync light share one row with no room for the
// flag beside them, so it drops under the name instead.
must('.wm-year{','.demoflag{display:inline-block;margin-left:10px;padding:2px 8px;border-radius:999px;vertical-align:2px;'
  +'font-size:9.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;line-height:1.4;white-space:nowrap;'
  +'color:var(--chrome);background:var(--chrome-muted)}\n'
  +'  @media (max-width:820px){.demoflag{display:block;width:max-content;margin:3px 0 0;font-size:8px;padding:1px 6px}}\n  .wm-year{','the masthead styles');
/* The live file sits one level ABOVE the repo, so the demo must be written
   into the repo (buildkit's parent) rather than next to the source. */
const OUT=process.argv[3]||process.env.DEMO_OUT||path.join(__dirname,'..','demo.html');

/* Last line of defence: never write a demo that still carries a real term.
   Card art is stripped above, but base64 can still coincidentally match, so
   scan the markup with data: URIs removed. */
const scan=out.replace(/data:image\/[^"')]+/g,'');
// Whole words only — a three-letter brand was otherwise found inside "dashboard"
const leaked=(MAP.forbidden||[]).filter(t=>new RegExp('(?<![A-Za-z0-9])'+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![A-Za-z0-9])','i').test(scan));
// Always checked, map or no map: a JWT, or a real Supabase project subdomain.
if(/eyJ[A-Za-z0-9_-]{20,}/.test(scan)) leaked.push('JWT/anon key');
if(/https:\/\/[a-z0-9]{16,}\.supabase\.co/i.test(scan)) leaked.push('Supabase project URL');
if(leaked.length){
  console.error('ABORTED — real terms survived into the demo: '+leaked.join(', '));
  console.error('Nothing was written. Fix the sanitization in makedemo.js before publishing.');
  process.exit(1);
}

fs.writeFileSync(OUT,out);
console.log('read', SRC, '→ wrote', OUT, '|', Math.round(out.length/1024),'KB (real file is', Math.round(html.length/1024)+'KB)');
console.log('leak guard: clean against', (MAP.forbidden||[]).length, 'forbidden terms + key patterns');
// The app schedules async work (a dynamic import) that has no meaning under
// Node; exit now that the file is written so it cannot fail the build.
process.exit(0);
