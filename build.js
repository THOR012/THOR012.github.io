const fs = require("fs");
const path = require("path");
const { minify: minifyHtml } = require("html-minifier-terser");
const JavaScriptObfuscator = require("javascript-obfuscator");
const dotenv = require("dotenv");

// Load only .env file
const envPath = path.join(__dirname, "src/.env");
const parsedEnv = dotenv.parse(fs.readFileSync(envPath)); // only .env values

// Create build directory
const buildDir = path.join(__dirname, "public");
if (!fs.existsSync(buildDir)) fs.mkdirSync(buildDir);

// 1. Obfuscate script.js
const jsPath = "src/script.js";
const jsCode = fs.readFileSync(jsPath, "utf-8");
const obfuscatedJs = JavaScriptObfuscator.obfuscate(jsCode, {
    compact: true,
    controlFlowFlattening: true,
    stringArray: true,
    stringArrayThreshold: 0.75,
    stringArrayEncoding: ["base64"],
    stringArrayWrappersCount: 3,
    stringArrayWrappersChainedCalls: true,
    stringArrayWrappersParametersMaxCount: 5,

});
fs.writeFileSync(path.join(buildDir, "script.js"), obfuscatedJs.getObfuscatedCode());

// 2. Generate env.js with only selected keys from .env
const filteredEnv = {};
for (const key in parsedEnv) {
    filteredEnv[key] = parsedEnv[key];
}
const envJsRaw = `window.env = ${JSON.stringify(filteredEnv, null, 2)};`;

// Optional: Obfuscate env.js too
const obfuscatedEnv = JavaScriptObfuscator.obfuscate(envJsRaw, {
    compact: true,
    controlFlowFlattening: true,
    stringArray: true,
    stringArrayThreshold: 0.75,
    stringArrayEncoding: ["base64"],
    stringArrayWrappersCount: 3,
    stringArrayWrappersChainedCalls: true,
    stringArrayWrappersParametersMaxCount: 5,
});
fs.writeFileSync(path.join(buildDir, "env.js"), obfuscatedEnv.getObfuscatedCode());

// 3. Minify HTML and inject env.js
const htmlPath = "src/index.html";
let htmlCode = fs.readFileSync(htmlPath, "utf-8");

// Inject env.js before script.js
htmlCode = htmlCode.replace(
    /<script\s+src="script\.js"><\/script>/i,
    `<script src="env.js"></script>\n    <script src="script.js"></script>`
);

// Minify and write to build
minifyHtml(htmlCode, {
    compact: true,
    controlFlowFlattening: true,
    stringArray: true,
    stringArrayThreshold: 0.75,
    stringArrayEncoding: ["base64"],
    stringArrayWrappersCount: 3,
    stringArrayWrappersChainedCalls: true,
    stringArrayWrappersParametersMaxCount: 5,
}).then(minifiedHtml => {
    fs.writeFileSync(path.join(buildDir, "index.html"), minifiedHtml);
});

// 4. Copy CSS
fs.copyFileSync("src/styles.css", path.join(buildDir, "styles.css"));

