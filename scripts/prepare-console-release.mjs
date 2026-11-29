import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';

const [distArg, hostArg, releaseId] = process.argv.slice(2);
assert(distArg && hostArg && releaseId, 'Usage: node scripts/prepare-console-release.mjs DIST HTTPS_HOST RELEASE_ID');
const host = new URL(hostArg);
assert.equal(host.protocol, 'https:');
assert(/^[a-zA-Z0-9.-]+$/.test(host.hostname));
assert(/^[a-zA-Z0-9-]+$/.test(releaseId));
const dist = path.resolve(distArg);
const indexFile = path.join(dist, 'index.html');
let html = fs.readFileSync(indexFile, 'utf8');
const script = html.match(/<script\s+src="([^"]*assets\/@fleetbase\/console(?:-[^"/]+)?\.js)"[^>]*><\/script>/);
assert(script, 'Expected one console application script');
const oldSrc = script[1];
const oldFile = path.resolve(dist, `.${oldSrc}`);
assert(oldFile.startsWith(dist + path.sep));
let js = fs.readFileSync(oldFile, 'utf8');
const markers = ['define("@fleetbase/console/config/environment",', "define('@fleetbase/console/config/environment',"];
const start = Math.max(...markers.map((marker) => js.lastIndexOf(marker)));
assert(start >= 0, 'Embedded build configuration was not found');
let configTail = js.slice(start);
assert(/["']?environment["']?\s*:\s*["']production["']/.test(configTail), 'Console release must be built with the production environment');
const runtimeConfigFlag = configTail.match(/(["']?disableRuntimeConfig["']?\s*:\s*)(true|false|!0|!1)/);
assert(runtimeConfigFlag, 'Embedded build must declare disableRuntimeConfig');
configTail = configTail.replace(runtimeConfigFlag[0], `${runtimeConfigFlag[1]}${runtimeConfigFlag[2] === '!0' ? '!1' : 'false'}`);
const socket = configTail.match(/(["']?socket["']?\s*:\s*\{[^{}]+\})/);
assert(socket, 'Embedded build must declare secure socket settings');
let updatedSocket = socket[0];
const secure = updatedSocket.match(/(["']?secure["']?\s*:\s*)(true|false|!0|!1)/);
const port = updatedSocket.match(/(["']?port["']?\s*:\s*)(?:"\d+"|'\d+'|\d+)/);
assert(secure && port, 'Embedded socket settings must include secure and port values');
updatedSocket = updatedSocket.replace(secure[0], `${secure[1]}true`).replace(port[0], `${port[1]}443`);
configTail = configTail.replace(socket[0], updatedSocket);
js = js.slice(0,start) + configTail;
const content = Buffer.from(js);
const fingerprint = crypto.createHash('md5').update(content).digest('hex');
const newSrc = oldSrc.replace(/console(?:-[a-f0-9]+)?\.js$/, `console-${fingerprint}.js`);
const newFile = path.resolve(dist, `.${newSrc}`);
const integrity = ['sha256','sha512'].map(name=>`${name}-${crypto.createHash(name).update(content).digest('base64')}`).join(' ');
fs.writeFileSync(newFile, content);
html = html.replace(script[0], `<script src="${newSrc}" integrity="${integrity}"></script>`);
html = html.replace('initial-scale=1, maximum-scale=1','initial-scale=1').replace('<title>Kodewaves Transport ERP</title>','<title>Transport Diary</title>').replace('<title>Kodewaves TMS</title>','<title>Transport Diary</title>').replace('content="#0b1220"','content="#f5f6f5"').replace('color="#16b8a6"','color="#b65b32"').replace('color="#426b57"','color="#b65b32"');
const releaseStyles = [
    ['kodewaves-auth-layout', 'console/public/kodewaves-auth-layout.css'],
    ['transport-diary-panel-layout', 'console/public/transport-diary-panel-layout.css'],
].map(([name, source]) => {
    const file = `${name}-${releaseId}.css`;
    fs.copyFileSync(source, path.join(dist, file));
    return { name, file };
});
html = html.replace(/<link[^>]*data-transport-diary-release-style="[^"]*"[^>]*>/g, '');
html = html.replace(/<link[^>]*href="[^"]*kodewaves-auth-layout\.css(?:\?[^"]*)?"[^>]*>/g, '');
const styleLinks = releaseStyles
    .map(({ name, file }) => `<link data-transport-diary-release-style="${name}" rel="stylesheet" href="/${file}">`)
    .join('');
html = html.replace('</head>', `${styleLinks}</head>`);
fs.writeFileSync(indexFile,html);
const runtimeConfig = { API_HOST:host.origin, API_NAMESPACE:'int/v1', SOCKETCLUSTER_HOST:host.hostname, SOCKETCLUSTER_PATH:'/socketcluster/', SOCKETCLUSTER_SECURE:true, SOCKETCLUSTER_PORT:443 };
fs.writeFileSync(path.join(dist,'fleetbase.config.json'),JSON.stringify(runtimeConfig,null,2));
const extensions = JSON.parse(fs.readFileSync(path.join(dist,'extensions.json'),'utf8'));
const assetManifestPath = path.join(dist, 'asset-manifest.json');
assert(fs.existsSync(assetManifestPath), 'Console asset-manifest.json is required for release validation');
const assetManifest = JSON.parse(fs.readFileSync(assetManifestPath, 'utf8'));
const localAssetPath = (uri) => {
    const pathname = decodeURIComponent(new URL(uri, host.origin).pathname);
    const file = path.resolve(dist, `.${pathname}`);
    assert(file.startsWith(dist + path.sep), `Asset path escapes the release directory: ${uri}`);
    return file;
};

for (const extension of extensions) {
    const bundle = assetManifest.bundles?.[extension.name];
    assert(bundle, `Asset manifest is missing extension bundle: ${extension.name}`);
    for (const asset of bundle.assets ?? []) {
        const file = localAssetPath(asset.uri);
        assert(fs.existsSync(file) && fs.statSync(file).isFile(), `Missing ${extension.name} ${asset.type} asset: ${asset.uri}`);
    }
}

for (const [, uri] of html.matchAll(/(?:src|href)="(\/[^\"]+)"/g)) {
    if (uri.startsWith('//')) continue;
    const file = localAssetPath(uri);
    assert(fs.existsSync(file) && fs.statSync(file).isFile(), `Missing Console entry asset: ${uri}`);
}

const report = { release:releaseId, preparedAt:new Date().toISOString(), script:newSrc, scriptSha256:crypto.createHash('sha256').update(content).digest('hex'), styles:releaseStyles, extensions };
fs.writeFileSync(path.join(dist,'release.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify({release:report.release,script:report.script,theme:report.theme}));
