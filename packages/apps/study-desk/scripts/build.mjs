import {cp,mkdir,rm,writeFile} from "node:fs/promises";
import {execFileSync} from "node:child_process";
import path from "node:path";
import {fileURLToPath} from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),".."),web=path.join(root,"web"),out=path.join(root,"dist");
const hub=process.env.APP_CONFIG_IDENTITY_HUB_URL||"";
if(hub&&!/^https:\/\//.test(hub))throw Error("Identity hub must use HTTPS");
execFileSync("npm",["install","--no-package-lock","--no-audit","--no-fund"],{cwd:web,stdio:"inherit"});
// Next.js generates package.json files under .next that are not workspace packages.
const nextCache=path.join(web,".next"),exportDir=path.join(web,"out");
await rm(nextCache,{recursive:true,force:true});
await rm(exportDir,{recursive:true,force:true});
try {
  execFileSync("npm",["run","build"],{cwd:web,stdio:"inherit"});
  await rm(out,{recursive:true,force:true});
  await mkdir(out,{recursive:true});
  await cp(exportDir,out,{recursive:true});
} finally {
  await rm(nextCache,{recursive:true,force:true});
  await rm(exportDir,{recursive:true,force:true});
}
await cp(path.join(root,"site","study-icon.svg"),path.join(out,"study-icon.svg"));
const identity=fileURLToPath(import.meta.resolve("@creator-workspace/capability-identity"));
await cp(path.join(path.dirname(identity),"identity.mjs"),path.join(out,"identity.mjs"));
await writeFile(path.join(out,"config.js"),"export default "+JSON.stringify({identityHubUrl:hub})+";\n");
