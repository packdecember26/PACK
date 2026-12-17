"""Bundle the pinned PACK web release for a free-to-play iPhone build."""
from pathlib import Path
import sys
from shutil import copyfile

root = Path(sys.argv[1])

def replace(filename, old, new):
    path = root / filename
    src = path.read_text()
    if src.count(old) != 1:
        raise ValueError(f"{filename}: expected one match for {old!r}")
    path.write_text(src.replace(old, new, 1))

replace("index.html", '<html lang="en">', '<html lang="en" class="pack-native-ios">')
replace("index.html", "<head>", '<head><meta name="pack-native-ios" content="true">')
replace("index.html", "width=device-width,initial-scale=1,viewport-fit=cover",
        "width=device-width,initial-scale=1,viewport-fit=cover,shrink-to-fit=no")
replace("index.html", "</head>", '<link rel="stylesheet" href="./native-ios.css">\n</head>')
copyfile(Path(__file__).with_name("native-ios.css"), root / "native-ios.css")
replace("app.mjs", "const GEM_BUNDLES=", "const NATIVE_IOS=true;\nconst GEM_BUNDLES=")
replace("app.mjs", "const statusJob=requestGemCheckout(", "const statusJob=NATIVE_IOS?Promise.resolve():requestGemCheckout(")
replace("app.mjs", "if(startup&&!checkoutRefreshed", "if(!NATIVE_IOS&&startup&&!checkoutRefreshed")
replace("app.mjs", " if(merchantTab==='gem'){\n", """ if(merchantTab==='gem'&&NATIVE_IOS)return '<section class="merchant-view"><h2>Merchant</h2>'+tabs+balances+'<h3>Gem Merchant</h3><p class="muted">Purchases are not available in the iPhone app. You can earn Gems by leveling up.</p></section>';
 if(merchantTab==='gem'){
""")
replace("app.mjs", "if(checkoutMode!=='live'||", "if(NATIVE_IOS||checkoutMode!=='live'||")
replace("online-client.mjs", "const pkceReturn=new URL('./',location.href).href;",
        """const pkceReturn='https://packdecember26.github.io/PACK/';
// The app can verify a code inline or the HTTPS confirmation link in Safari.
const nativeHttp=globalThis.Capacitor?.Plugins?.CapacitorHttp;
async function nativeEdgeFetch(url,options){
 if(!nativeHttp)return fetch(url,options);
 const reply=await nativeHttp.request({url,method:options.method,headers:options.headers,data:JSON.parse(options.body),connectTimeout:15000,readTimeout:15000,responseType:'json'});
 return {ok:reply.status>=200&&reply.status<300,status:reply.status,json:async()=>typeof reply.data==='string'?JSON.parse(reply.data):reply.data};
}
""")
for route in ("pack-ranked","pack-delete-account"):
    replace("online-client.mjs", f"await fetch(PACK_BACKEND_URL+'/functions/v1/{route}'", f"await nativeEdgeFetch(PACK_BACKEND_URL+'/functions/v1/{route}'")
# Fail closed if the stub is ever invoked by another part of the web bundle.
prefix = "export async function requestGemCheckout(payload){\n"
replace("online-client.mjs", prefix, prefix+" throw Error('Real-money checkout is unavailable in the iPhone app.');\n")

# The web and iPhone builds share accounts, but the iPhone storefront must
# never redeem the paid web wallet or the purchase-only construction timer.
replace("app.mjs", "const gemTotal=()=>(s.gems??0)+wallet;", "const gemTotal=()=>s.gems??0;")
replace("app.mjs", "if(!account.signedIn()||constructionStatusPending)return;",
        "if(NATIVE_IOS||!account.signedIn()||constructionStatusPending)return;")
replace("app.mjs", "const instantBuildsActive=()=>account.signedIn()&&",
        "const instantBuildsActive=()=>!NATIVE_IOS&&account.signedIn()&&")
replace("app.mjs", "const receipt=account.signedIn()?constructionPerk.paidAt():null;",
        "const receipt=!NATIVE_IOS&&account.signedIn()?constructionPerk.paidAt():null;")
replace("app.mjs", "try{const balance=await gemWalletBalance();if(account.signedIn()&&Number.isSafeInteger(balance)&&balance>=0)wallet=balance;}catch{}",
        "if(!NATIVE_IOS)try{const balance=await gemWalletBalance();if(account.signedIn()&&Number.isSafeInteger(balance)&&balance>=0)wallet=balance;}catch{}")
replace("app.mjs", "async function finalizeShop(draft,purchase){",
        "async function finalizeShop(draft,purchase){\n if(NATIVE_IOS&&purchase.paidSpent>0)return false;")
replace("app.mjs", "s.gems=result.gems;wallet=result.balance;s.accountName=result.profile.name;",
        "s.gems=result.gems;if(!NATIVE_IOS)wallet=result.balance;s.accountName=result.profile.name;")
path = root / "app.mjs"
source = path.read_text()
old_assign = "if(Number.isSafeInteger(reply.balance)&&reply.balance>=0)wallet=reply.balance;"
assert source.count(old_assign) == 2
path.write_text(source.replace(old_assign, "if(!NATIVE_IOS)" + old_assign))
replace("online-client.mjs", "export const gemWalletBalance=()=>unwrap(api.rpc('pack_gem_balance'));",
        "export const gemWalletBalance=async()=>0;")
replace("online-client.mjs", "export const instantConstructionStatus=()=>unwrap(api.rpc('pack_instant_construction_status').abortSignal(AbortSignal.timeout(8000)));",
        "export const instantConstructionStatus=async()=>null;")
