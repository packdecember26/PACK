"""Bundle the pinned clean-slate PACK web release for an internal iPhone build."""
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
replace("app.mjs", " if(merchantTab==='gem'){\n", """ if(merchantTab==='gem'&&NATIVE_IOS)return '<section class="merchant-view"><h2>Merchant</h2>'+tabs+balances+'<h3>Gem Merchant</h3><p class="muted">Purchases are not available in this iPhone playtest. You can earn Gems by leveling up.</p></section>';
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
replace("online-client.mjs", prefix, prefix+" throw Error('Real-money checkout is unavailable in this iPhone playtest.');\n")
