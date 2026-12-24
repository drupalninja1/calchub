const f=(n,d=2)=>isFinite(n)?n.toLocaleString(undefined,{minimumFractionDigits:d,maximumFractionDigits:d}):"–";
const rows=a=>a.map(([k,v])=>`<div class="row"><span>${k}</span><b>${v}</b></div>`).join("");
const big=(l,v)=>`<div>${l}</div><div class="big">${v}</div>`;
const U=(n,d=2)=>isFinite(n)?(n<0?"-":"")+"$"+f(Math.abs(n),d):"–";
const g=(a,b)=>b?g(b,a%b):a,F=n=>n<2?1:n*F(n-1),L=Math.log10;
function numberList(value) {
  const tokens=String(value).trim().split(/[,\s]+/).filter(Boolean);
  if (tokens.length>10000 || tokens.some(token=>!Number.isFinite(Number(token)) || Math.abs(Number(token))>1e100))
    throw new Error('Enter up to 10,000 finite numbers, separated by spaces or commas.');
  return tokens.map(Number);
}
const tools=[
{id:"loan",cat:"Finance",ic:"🏠",name:"Mortgage",desc:"Monthly payment with tax, insurance, PMI, extra payments and schedule",
 fields:[["price","Home price ($)",400000],["down","Down payment ($)",80000],["rate","Interest rate %",6.5],["yrs","Loan term (years)",30],["tax","Property tax ($ / year)",4800],["ins","Home insurance ($ / year)",1200],["pmi","PMI % / year (if down < 20%)",0.5],["hoa","HOA ($ / year)",0],["extra","Extra payment ($ / month)",0]],
 calc:v=>{const A=v.price-v.down,r=v.rate/1200,n=Math.round(v.yrs*12),b0=A>0?A:0,pi=b0?(r?b0*r/(1-Math.pow(1+r,-n)):b0/n):0,hoa=v.hoa/12,tax=v.tax/12,ins=v.ins/12,pmi=v.price&&v.down/v.price<.2?b0*v.pmi/1200:0;let bal=b0,ti=0,m=0,yr=[],yi=0,yp=0;while(bal>0.005&&m<n+600){const i=bal*r,p=Math.min(bal,pi+v.extra-i);if(p<=0)break;bal-=p;ti+=i;yi+=i;yp+=p;m++;if(m%12==0||bal<=0.005){yr.push([Math.ceil(m/12),yi,yp,Math.max(0,bal)]);yi=yp=0}}
  const tot=pi+tax+ins+pmi+hoa+v.extra;return big("Monthly payment",U(tot))+rows([["Principal & interest",U(pi)],["Property tax",U(tax)],["Home insurance",U(ins)],["PMI",U(pmi)],["HOA",U(hoa)],["Extra payment",U(v.extra)],["Loan amount",U(b0)],["Total interest",U(ti)],["Payoff time",Math.floor(m/12)+"y "+m%12+"m"]])+`<h3 style="margin:16px 0 6px">Amortization schedule</h3><div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:.9rem"><tr style="text-align:right;color:var(--mu)"><th>Year</th><th>Interest</th><th>Principal</th><th>Ending balance</th></tr>${yr.map(y=>`<tr style="text-align:right;border-top:1px solid var(--bd)"><td>${y[0]}</td><td>${U(y[1],0)}</td><td>${U(y[2],0)}</td><td>${U(y[3],0)}</td></tr>`).join("")}</table></div>`}},
{id:"comp",cat:"Finance",ic:"📈",name:"Compound Interest",desc:"Grow savings with monthly deposits",
 fields:[["p","Starting amount",5000],["m","Monthly deposit",200],["rate","Annual rate %",7],["yrs","Years",20]],
 calc:v=>{const r=v.rate/1200;let b=v.p;for(let i=0;i<v.yrs*12;i++)b=b*(1+r)+v.m;
  const dep=v.p+v.m*v.yrs*12;return big("Future value",U(b))+rows([["Total deposited",U(dep)],["Interest earned",U(b-dep)]])}},
{id:"tax",cat:"Finance",ic:"🧾",name:"Sales Tax & Tip",desc:"Total with tax and tip, split by person",
 fields:[["amt","Bill amount",85],["tax","Tax %",8],["tip","Tip %",18],["ppl","People",2]],
 calc:v=>{const t=v.amt*v.tax/100,tp=v.amt*v.tip/100,tot=v.amt+t+tp;
  return big("Total",U(tot))+rows([["Tax",U(t)],["Tip",U(tp)],["Per person",U(tot/Math.max(1,v.ppl))]])}},
{id:"bmi",cat:"Health",ic:"⚖️",name:"BMI",desc:"Body mass index from height and weight",
 fields:[["kg","Weight (kg)",70],["cm","Height (cm)",175]],
 calc:v=>{const b=v.kg/Math.pow(v.cm/100,2);const c=b<18.5?"Underweight":b<25?"Normal":b<30?"Overweight":"Obese";
  return big("BMI",f(b,1))+rows([["Category",c]])}},
{id:"bmr",cat:"Health",ic:"🔥",name:"Calories (BMR)",desc:"Daily energy needs, Mifflin-St Jeor",
 fields:[["kg","Weight (kg)",70],["cm","Height (cm)",175],["age","Age",30],["sex","Sex",["Male","Female"]],["act","Activity",[["Sedentary",1.2],["Light",1.375],["Moderate",1.55],["Very active",1.725]]]],
 calc:v=>{const b=10*v.kg+6.25*v.cm-5*v.age+(v.sex=="Male"?5:-161);
  return big("Maintenance calories",f(b*v.act,0)+" kcal")+rows([["BMR",f(b,0)+" kcal"]])}},
{id:"pct",cat:"Math",ic:"％",name:"Percentage",desc:"X% of Y, and what percent is X of Y",
 fields:[["x","X",20],["y","Y",150]],
 calc:v=>big(v.x+"% of "+v.y,f(v.x*v.y/100))+rows([[v.x+" is what % of "+v.y,v.y===0?"Not defined":f(v.x/v.y*100)+"%"],["Change from X to Y",v.x===0?"Not defined":f((v.y-v.x)/v.x*100)+"%"]])},
{id:"sd",cat:"Math",ic:"📊",name:"Standard Deviation",desc:"Mean and spread of a number list",
 fields:[["list","Numbers (comma separated)","4, 8, 15, 16, 23, 42"]],
 calc:v=>{const a=numberList(v.list);if(a.length<2)return "Enter at least 2 numbers";
  const m=a.reduce((s,x)=>s+x,0)/a.length,ss=a.reduce((s,x)=>s+(x-m)**2,0);
  return big("Sample std dev",f(Math.sqrt(ss/(a.length-1)),4))+rows([["Count",a.length],["Mean",f(m,4)],["Population std dev",f(Math.sqrt(ss/a.length),4)]])}},
{id:"age",cat:"Everyday",ic:"🎂",name:"Age",desc:"Exact age in years, months and days",
 fields:[["dob","Date of birth","2000-01-01","date"]],
 calc:v=>{const d=new Date(v.dob),n=new Date();if(isNaN(d))return "Pick a date";
  let y=n.getFullYear()-d.getFullYear(),m=n.getMonth()-d.getMonth(),dd=n.getDate()-d.getDate();
  if(dd<0){m--;dd+=new Date(n.getFullYear(),n.getMonth(),0).getDate()}if(m<0){y--;m+=12}
  return big("Age",`${y}y ${m}m ${dd}d`)+rows([["Days lived",f(Math.floor((n-d)/864e5),0)]])}},
{id:"conv",cat:"Everyday",ic:"📏",name:"Unit Converter",desc:"Length, weight and temperature",
 fields:[["val","Value",10],["u","Convert",[["km → miles","km"],["miles → km","mi"],["kg → lb","kg"],["lb → kg","lb"],["°C → °F","c"],["°F → °C","f"],["cm → inches","cm"],["inches → cm","in"]]]],
 calc:v=>{const x=v.val,m={km:[x/1.609344,"mi"],mi:[x*1.609344,"km"],kg:[x/0.45359237,"lb"],lb:[x*0.45359237,"kg"],c:[x*9/5+32,"°F"],f:[(x-32)*5/9,"°C"],cm:[x/2.54,"in"],in:[x*2.54,"cm"]}[v.u];
  return big("Result",f(m[0],4)+" "+m[1])}},
{id:"pw",cat:"Everyday",ic:"🔐",name:"Password Generator",desc:"Random strong passwords",
 fields:[["len","Length",16],["sym","Symbols",["Yes","No"]]],
 calc:v=>{let c="abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"+(v.sym=="Yes"?"!@#$%^&*-_?":"");
  const L=Math.min(64,Math.max(4,v.len)),a=crypto.getRandomValues(new Uint32Array(L));
  return big("Your password",`<span style="word-break:break-all;font-size:1.2rem;font-family:monospace">${[...a].map(x=>c[x%c.length]).join("")}</span>`)+`<p style="color:var(--mu);margin:8px 0 0">Edit any field to generate a new one.</p>`}},
{id:"si",cat:"Finance",ic:"💵",name:"Simple Interest",desc:"Interest without compounding",fields:[["p","Principal",1000],["r","Rate %",5],["t","Years",3]],calc:v=>big("Interest",U(v.p*v.r*v.t/100))+rows([["Total",U(v.p*(1+v.r*v.t/100))]])},
{id:"disc",cat:"Finance",ic:"🏷️",name:"Discount / Percent Off",desc:"Sale price and savings",fields:[["p","Price",100],["d","Discount %",25]],calc:v=>big("You pay",U(v.p*(1-v.d/100)))+rows([["You save",U(v.p*v.d/100)]])},
{id:"vat",cat:"Finance",ic:"🧮",name:"VAT / GST",desc:"Add or remove VAT",fields:[["a","Amount",1000],["r","VAT %",17]],calc:v=>big("Total with VAT",U(v.a*(1+v.r/100)))+rows([["VAT",U(v.a*v.r/100)],["Net if amount already includes VAT",U(v.a/(1+v.r/100))]])},
{id:"roi",cat:"Finance",ic:"💹",name:"ROI",desc:"Return on investment",fields:[["i","Invested",1000],["r","Returned",1500],["y","Years",2]],calc:v=>big("ROI",f((v.r-v.i)/v.i*100)+"%")+rows([["Profit",U(v.r-v.i)],["Annualized",f((Math.pow(v.r/v.i,1/v.y)-1)*100)+"%"]])},
{id:"mar",cat:"Finance",ic:"📉",name:"Margin & Markup",desc:"Profit margin from cost and price",fields:[["c","Cost",60],["r","Selling price",100]],calc:v=>big("Margin",f((v.r-v.c)/v.r*100)+"%")+rows([["Profit",U(v.r-v.c)],["Markup",f((v.r-v.c)/v.c*100)+"%"]])},
{id:"sal",cat:"Finance",ic:"💼",name:"Salary",desc:"Hourly pay to yearly, monthly, weekly",fields:[["h","Hourly rate",20],["w","Hours per week",40]],calc:v=>big("Annual",U(v.h*v.w*52))+rows([["Monthly",U(v.h*v.w*52/12)],["Weekly",U(v.h*v.w)],["Daily (5 days)",U(v.h*v.w/5)]])},
{id:"inf",cat:"Finance",ic:"🎈",name:"Inflation",desc:"What things cost in the future",fields:[["a","Amount today",1000],["r","Inflation %",5],["y","Years",10]],calc:v=>big("Same goods will cost",U(v.a*Math.pow(1+v.r/100,v.y)))+rows([["Buying power of today’s amount",U(v.a/Math.pow(1+v.r/100,v.y))]])},
{id:"fv",cat:"Finance",ic:"⏳",name:"Present & Future Value",desc:"Time value of money",fields:[["a","Amount",10000],["r","Rate %",8],["y","Years",5]],calc:v=>big("Future value",U(v.a*Math.pow(1+v.r/100,v.y)))+rows([["Present value of this amount",U(v.a/Math.pow(1+v.r/100,v.y))]])},
{id:"cc",cat:"Finance",ic:"💳",name:"Credit Card / Debt Payoff",desc:"Months to pay off a balance",fields:[["b","Balance",5000],["r","APR %",24],["p","Monthly payment",200]],calc:v=>{const r=v.r/1200;if(v.p<=v.b*r)return "Payment is too low to ever pay this off.";const n=Math.ceil(-Math.log(1-v.b*r/v.p)/Math.log(1+r));return big("Payoff time",n+" months")+rows([["Years",f(n/12,1)],["Total interest",U(n*v.p-v.b)]])}},
{id:"dti",cat:"Finance",ic:"📋",name:"Debt-to-Income",desc:"Monthly debt vs income",fields:[["d","Monthly debt payments",800],["i","Monthly income",3000]],calc:v=>{const x=v.d/v.i*100;return big("DTI",f(x)+"%")+rows([["Rating",x<=36?"Healthy":x<=43?"Borderline":"High"]])}},
{id:"bf",cat:"Health",ic:"📐",name:"Body Fat (US Navy)",desc:"Estimate from tape measurements",fields:[["s","Sex",["Male","Female"]],["h","Height (cm)",175],["n","Neck (cm)",38],["w","Waist (cm)",85],["p","Hip (cm, women)",95]],calc:v=>{const x=v.s=="Male"?86.01*L(v.w-v.n)-70.041*L(v.h)+36.76:163.205*L(v.w+v.p-v.n)-97.684*L(v.h)-78.387;return big("Body fat",f(x,1)+"%")+rows([["Lean mass share",f(100-x,1)+"%"]])}},
{id:"iw",cat:"Health",ic:"🎯",name:"Ideal Weight",desc:"Devine formula",fields:[["s","Sex",["Male","Female"]],["h","Height (cm)",175]],calc:v=>big("Ideal weight",f((v.s=="Male"?50:45.5)+2.3*(v.h/2.54-60),1)+" kg")},
{id:"mac",cat:"Health",ic:"🥗",name:"Macros",desc:"Protein, carbs, fat in grams",fields:[["c","Daily calories",2000],["m","Split",[["Balanced 40/30/30","40,30,30"],["Low carb 20/40/40","20,40,40"],["High protein 30/40/30","30,40,30"]]]],calc:v=>{const[c,p,t]=v.m.split(",").map(Number);return big("Protein",f(v.c*p/400,0)+" g")+rows([["Carbs",f(v.c*c/400,0)+" g"],["Fat",f(v.c*t/900,0)+" g"]])}},
{id:"hr",cat:"Health",ic:"❤️",name:"Target Heart Rate",desc:"Training zones by age",fields:[["a","Age",30]],calc:v=>{const m=220-v.a;return big("Max heart rate",m+" bpm")+rows([["Fat burn 60–70%",f(m*.6,0)+"–"+f(m*.7,0)],["Cardio 70–80%",f(m*.7,0)+"–"+f(m*.8,0)],["Peak 80–90%",f(m*.8,0)+"–"+f(m*.9,0)]])}},
{id:"orm",cat:"Health",ic:"🏋️",name:"One Rep Max",desc:"Epley formula",fields:[["w","Weight lifted (kg)",80],["r","Reps",8]],calc:v=>big("Estimated 1RM",f(v.w*(1+v.r/30),1)+" kg")+rows([["85%",f(v.w*(1+v.r/30)*.85,1)],["70%",f(v.w*(1+v.r/30)*.7,1)]])},
{id:"due",cat:"Health",ic:"👶",name:"Due Date",desc:"From last period date",fields:[["d","First day of last period","2026-10-01","date"]],calc:v=>{const d=new Date(v.d);if(isNaN(d))return "Pick a date";d.setDate(d.getDate()+280);return big("Estimated due date",d.toDateString())}},
{id:"pace",cat:"Health",ic:"🏃",name:"Running Pace",desc:"Pace and speed",fields:[["k","Distance (km)",5],["m","Time (minutes)",30]],calc:v=>{const p=v.m/v.k,a=Math.floor(p);return big("Pace",a+":"+String(Math.round((p-a)*60)).padStart(2,"0")+" /km")+rows([["Speed",f(v.k/v.m*60,1)+" km/h"]])}},
{id:"sleep",cat:"Health",ic:"😴",name:"Sleep Calculator",desc:"Bedtimes from wake-up time",fields:[["t","Wake up at","07:00","time"]],calc:v=>{const[h,m]=v.t.split(":").map(Number),w=h*60+m,z=x=>{x=(x%1440+1440)%1440;return String(Math.floor(x/60)).padStart(2,"0")+":"+String(x%60).padStart(2,"0")};return big("Go to bed at",z(w-555)+" or "+z(w-465))+rows([["6 cycles (9h)",z(w-555)],["5 cycles (7.5h)",z(w-465)],["4 cycles (6h)",z(w-375)]])}},
{id:"frac",cat:"Math",ic:"½",name:"Fraction",desc:"Add, subtract, multiply, divide",fields:[["a","Numerator 1",1],["b","Denominator 1",2],["o","Operation",["+","−","×","÷"]],["c","Numerator 2",1],["d","Denominator 2",3]],calc:v=>{if(!v.b||!v.d)return "Denominator cannot be zero";if(v.o==="÷"&&!v.c)return "Cannot divide by zero";let n,d;if(v.o=="+"){n=v.a*v.d+v.c*v.b;d=v.b*v.d}else if(v.o=="−"){n=v.a*v.d-v.c*v.b;d=v.b*v.d}else if(v.o=="×"){n=v.a*v.c;d=v.b*v.d}else{n=v.a*v.d;d=v.b*v.c}if(!d)return "Denominator cannot be zero";if(d<0){d=-d;n=-n}const k=Math.abs(g(n,d))||1;return big("Result",n/k+"/"+d/k)+rows([["Decimal",f(n/d,6)]])}},
{id:"quad",cat:"Math",ic:"√",name:"Quadratic Formula",desc:"Solve ax² + bx + c = 0",fields:[["a","a",1],["b","b",-3],["c","c",2]],calc:v=>{const D=v.b*v.b-4*v.a*v.c;if(!v.a)return "a cannot be 0";if(D<0)return big("No real roots","")+rows([["Discriminant",f(D)]]);return big("x",f((-v.b+Math.sqrt(D))/2/v.a,4)+" , "+f((-v.b-Math.sqrt(D))/2/v.a,4))+rows([["Discriminant",f(D)]])}},
{id:"pyt",cat:"Math",ic:"📐",name:"Pythagorean Theorem",desc:"Hypotenuse from two sides",fields:[["a","Side a",3],["b","Side b",4]],calc:v=>big("Hypotenuse c",f(Math.hypot(v.a,v.b),4))+rows([["Area",f(v.a*v.b/2)]])},
{id:"circ",cat:"Math",ic:"⭕",name:"Circle",desc:"Area, circumference, diameter",fields:[["r","Radius",5]],calc:v=>big("Area",f(Math.PI*v.r*v.r,4))+rows([["Circumference",f(2*Math.PI*v.r,4)],["Diameter",f(2*v.r,4)]])},
{id:"lcm",cat:"Math",ic:"🔢",name:"LCM & GCF",desc:"Least common multiple, greatest common factor",fields:[["a","Number 1",12],["b","Number 2",18]],calc:v=>{const k=g(Math.abs(v.a),Math.abs(v.b));return big("GCF",k)+rows([["LCM",Math.abs(v.a/k*v.b)]])}},
{id:"pf",cat:"Math",ic:"🧱",name:"Prime Factorization",desc:"Break a number into primes",fields:[["n","Number",360]],calc:v=>{let n=Math.floor(v.n),o=[];if(n<2||n>1e12)return "Enter a whole number from 2 to 1e12";for(let p=2;p*p<=n;p++)while(n%p==0){o.push(p);n/=p}if(n>1)o.push(n);return big("Prime factors",o.join(" × "))+rows([["Is prime?",o.length==1?"Yes":"No"]])}},
{id:"mmm",cat:"Math",ic:"📈",name:"Mean, Median, Mode, Range",desc:"Basic statistics of a list",fields:[["l","Numbers (comma separated)","3, 7, 7, 2, 9, 10"]],calc:v=>{const a=numberList(v.l).sort((x,y)=>x-y);if(!a.length)return "Enter numbers";const m=Math.floor(a.length/2),c={};a.forEach(x=>c[x]=(c[x]||0)+1);const mx=Math.max(...Object.values(c));return big("Mean",f(a.reduce((s,x)=>s+x,0)/a.length,4))+rows([["Median",a.length%2?a[m]:(a[m-1]+a[m])/2],["Mode",mx===1?"No repeated value":Object.keys(c).filter(k=>c[k]==mx).join(", ")],["Range",a[a.length-1]-a[0]],["Sum",a.reduce((s,x)=>s+x,0)]])}},
{id:"pnc",cat:"Math",ic:"🎲",name:"Permutation & Combination",desc:"nPr and nCr",fields:[["n","n",10],["r","r",3]],calc:v=>v.r>v.n||v.n>170?"Need r ≤ n ≤ 170":big("nCr",f(F(v.n)/F(v.r)/F(v.n-v.r),0))+rows([["nPr",f(F(v.n)/F(v.n-v.r),0)]])},
{id:"pow",cat:"Math",ic:"🚀",name:"Exponent, Root & Log",desc:"x^y, y-th root, log base y",fields:[["x","x",8],["y","y",3]],calc:v=>big("x^y",f(Math.pow(v.x,v.y),4))+rows([["y-th root of x",f(v.x<0 && Number.isInteger(v.y) && Math.abs(v.y%2)===1 ? -Math.pow(-v.x,1/v.y) : Math.pow(v.x,1/v.y),6)],["log base y of x",f(Math.log(v.x)/Math.log(v.y),6)],["ln x",f(Math.log(v.x),6)]])},
{id:"base",cat:"Math",ic:"💻",name:"Binary, Hex & Octal",desc:"Convert a decimal number",fields:[["n","Decimal number",255]],calc:v=>{const n=Math.floor(Math.abs(v.n));return big("Binary",n.toString(2))+rows([["Hex",n.toString(16).toUpperCase()],["Octal",n.toString(8)]])}},
{id:"rom",cat:"Math",ic:"🏛️",name:"Roman Numerals",desc:"Number to Roman numeral",fields:[["n","Number (1–3999)",2026]],calc:v=>{let n=Math.floor(v.n),s="";if(n<1||n>3999)return "Enter 1 to 3999";[[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]].forEach(([k,r])=>{while(n>=k){s+=r;n-=k}});return big("Roman numeral",s)}},
{id:"slope",cat:"Math",ic:"📏",name:"Slope & Distance",desc:"Between two points",fields:[["a","x1",1],["b","y1",2],["c","x2",4],["d","y2",8]],calc:v=>big("Slope",v.c==v.a?"undefined":f((v.d-v.b)/(v.c-v.a),4))+rows([["Distance",f(Math.hypot(v.c-v.a,v.d-v.b),4)],["Midpoint","("+(v.a+v.c)/2+", "+(v.b+v.d)/2+")"]])},
{id:"rnd",cat:"Math",ic:"🎰",name:"Random Number",desc:"Random integers in a range",fields:[["a","Min",1],["b","Max",100],["n","How many",5]],calc:v=>big("Numbers",Array.from({length:Math.min(50,v.n)},()=>Math.floor(v.a+Math.random()*(v.b-v.a+1))).join(", "))+"<p style='color:var(--mu);margin:8px 0 0'>Edit any field to roll again.</p>"},
{id:"dd",cat:"Everyday",ic:"📅",name:"Days Between Dates",desc:"Day counter",fields:[["a","From","2026-01-01","date"],["b","To","2026-12-31","date"]],calc:v=>{const d=Math.round((new Date(v.b)-new Date(v.a))/864e5);return isNaN(d)?"Pick both dates":big("Days",f(d,0))+rows([["Weeks",f(d/7,1)],["Months (approx)",f(d/30.44,1)]])}},
{id:"dow",cat:"Everyday",ic:"🗓️",name:"Day of the Week",desc:"Which weekday is a date",fields:[["d","Date","2026-12-25","date"]],calc:v=>{const d=new Date(v.d+"T00:00");return isNaN(d)?"Pick a date":big("Weekday",d.toLocaleDateString(undefined,{weekday:"long"}))}},
{id:"gpa",cat:"Everyday",ic:"🎓",name:"GPA",desc:"4.0 scale, equal credits",fields:[["l","Grades (A, B+, C...)","A, B+, A-, C"]],calc:v=>{const m={"A+":4,A:4,"A-":3.7,"B+":3.3,B:3,"B-":2.7,"C+":2.3,C:2,"C-":1.7,"D+":1.3,D:1,F:0},a=String(v.l).toUpperCase().split(/[,\s]+/).filter(Boolean);if(a.some(x=>!Object.hasOwn(m,x)))return "Check each grade. Use A+ through D, or F.";return a.length?big("GPA",f(a.reduce((s,x)=>s+m[x],0)/a.length)):"Enter valid grades"}},
{id:"grade",cat:"Everyday",ic:"📝",name:"Final Grade Needed",desc:"Score needed on the final exam",fields:[["c","Current grade %",82],["w","Final exam weight %",30],["t","Target grade %",85]],calc:v=>big("Need on final",f((v.t-v.c*(1-v.w/100))/(v.w/100),1)+"%")},
{id:"fuel",cat:"Everyday",ic:"⛽",name:"Fuel Cost",desc:"Trip fuel cost",fields:[["d","Distance (km)",300],["e","Efficiency (km per litre)",12],["p","Price per litre ($)",1.60]],calc:v=>big("Trip cost",U(v.d/v.e*v.p))+rows([["Litres needed",f(v.d/v.e)]])},
{id:"ohm",cat:"Everyday",ic:"⚡",name:"Ohm’s Law",desc:"Current and power from V and R",fields:[["v","Voltage (V)",220],["r","Resistance (Ω)",55]],calc:v=>big("Current",f(v.v/v.r,3)+" A")+rows([["Power",f(v.v*v.v/v.r,1)+" W"]])},
{id:"elec",cat:"Everyday",ic:"🔌",name:"Electricity Cost",desc:"Cost of running an appliance",fields:[["w","Power (watts)",1500],["h","Hours per day",4],["p","Price per kWh ($)",0.20]],calc:v=>{const k=v.w*v.h/1000;return big("Monthly cost",U(k*30*v.p))+rows([["Daily kWh",f(k)],["Daily cost",U(k*v.p)]])}},
{id:"conc",cat:"Everyday",ic:"🧱",name:"Concrete",desc:"Slab volume with 10% waste",fields:[["l","Length (m)",5],["w","Width (m)",4],["t","Thickness (cm)",10]],calc:v=>{const m=v.l*v.w*v.t/100;return big("Concrete needed",f(m*1.1,2)+" m³")+rows([["Exact volume",f(m,2)+" m³"],["In cubic feet",f(m*35.3147*1.1,1)]])}},
{id:"wc",cat:"Everyday",ic:"🥶",name:"Wind Chill",desc:"Feels-like temperature",fields:[["t","Temperature (°C)",-5],["w","Wind (km/h)",20]],calc:v=>v.t>10||v.w<5?"Valid for ≤10°C and wind ≥5 km/h":big("Feels like",f(13.12+.6215*v.t-11.37*Math.pow(v.w,.16)+.3965*v.t*Math.pow(v.w,.16),1)+"°C")},
{id:"dew",cat:"Everyday",ic:"💧",name:"Dew Point",desc:"From temperature and humidity",fields:[["t","Temperature (°C)",30],["h","Humidity %",60]],calc:v=>{const a=Math.log(v.h/100)+17.62*v.t/(243.12+v.t);return big("Dew point",f(243.12*a/(17.62-a),1)+"°C")}},
{id:"b64",cat:"Everyday",ic:"🔤",name:"Base64 & URL Encode",desc:"Encode text",fields:[["t","Text","Hello Pakistan!"]],calc:v=>big("Base64",`<span style="word-break:break-all;font-size:1.1rem">${btoa(unescape(encodeURIComponent(v.t)))}</span>`)+rows([["URL encoded",`<span style="word-break:break-all">${encodeURIComponent(v.t)}</span>`]])}
];

// Guard the live, instant-result forms before running their individual formulas.
const positive={pyt:['a','b'],circ:['r'],fuel:['e'],ohm:['r'],conc:['l','w','t'],dew:['h'],grade:['w']};
const nonnegative={tax:['amt','tip','tax'],fuel:['d','p'],elec:['w','h','p'],pnc:['n','r'],base:['n']};
for (const tool of tools) {
  const run=tool.calc;
  tool.calc=v=>{
    for(const [key,label,initial,type] of tool.fields) {
      const x=v[key];
      if(x==null || !String(x).trim()) return 'Complete all fields.';
      if(type==='date'){
        const d=new Date(x+'T00:00:00Z');
        if(!Number.isFinite(d.getTime()) || d.toISOString().slice(0,10)!==x || x.startsWith('0000')) return 'Check the calendar date.';
      }
      if(typeof initial!=='number') continue;
      if(!Number.isFinite(x) || Math.abs(x)>Number.MAX_SAFE_INTEGER) return 'Enter a finite number within the supported range.';
      if(positive[tool.id]?.includes(key) && x<=0) return label+' must be positive.';
      if(nonnegative[tool.id]?.includes(key) && x<0) return label+' cannot be negative.';
      if(['frac','lcm','rnd','pnc','rom','base','pw'].includes(tool.id) && !Number.isInteger(x)) return 'Use whole numbers.';
    }
    if(tool.id==='frac' && Math.max(Math.abs(v.a),Math.abs(v.b),Math.abs(v.c),Math.abs(v.d))>67000000) return 'Use fraction terms up to 67 million in magnitude.';
    if(tool.id==='lcm' && !v.a && !v.b) return 'At least one number must be nonzero.';
    if(tool.id==='lcm' && !Number.isSafeInteger(v.a/g(v.a,v.b)*v.b)) return 'The common multiple exceeds exact integer precision.';
    if(tool.id==='rnd' && (v.a>v.b || v.n<1 || v.n>50)) return 'Use a minimum no higher than the maximum and a count from 1 to 50.';
    if(tool.id==='tax' && (!Number.isInteger(v.ppl)||v.ppl<1)) return 'Use a positive whole number of people.';
    if(tool.id==='grade' && v.w>100) return 'Final weight cannot exceed 100%.';
    if(tool.id==='elec' && v.h>24) return 'Hours per day cannot exceed 24.';
    if(tool.id==='dew' && (v.h>100 || v.t<=-243.12)) return 'Check temperature and use humidity up to 100%.';
    if(tool.id==='pw' && (v.len<4 || v.len>64)) return 'Choose a length from 4 to 64.';
    return run(v);
  };
}
export { tools };

