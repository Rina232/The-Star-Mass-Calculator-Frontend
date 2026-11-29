import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createCA, createCert } from "mkcert";

const certDir = path.resolve(process.cwd(), "certs");
const caKeyPath = path.join(certDir, "ca.key");
const caCertPath = path.join(certDir, "ca.crt");
const keyPath = path.join(certDir, "cert.key");
const certPath = path.join(certDir, "cert.crt");

const lanAddresses = Object.values(os.networkInterfaces())
    .flat()
    .filter((item) => item && item.family === "IPv4" && !item.internal)
    .map((item) => item.address);

const domains = [...new Set(["localhost", "127.0.0.1", ...lanAddresses, ...process.argv.slice(2)])];

fs.mkdirSync(certDir, { recursive: true });

let ca;
if (fs.existsSync(caKeyPath) && fs.existsSync(caCertPath)) {
    ca = { key: fs.readFileSync(caKeyPath, "utf8"), cert: fs.readFileSync(caCertPath, "utf8") };
    console.log("Используется существующий CA: certs/ca.crt");
} else {
    ca = await createCA({
        organization: "Star Classes Dev CA",
        countryCode: "RU",
        state: "Moscow",
        locality: "Moscow",
        validity: 825,
    });
    fs.writeFileSync(caKeyPath, ca.key);
    fs.writeFileSync(caCertPath, ca.cert);
    console.log("Создан CA: certs/ca.crt, certs/ca.key");
}

const cert = await createCert({
    ca: { key: ca.key, cert: ca.cert },
    domains,
    validity: 365,
});
fs.writeFileSync(keyPath, cert.key);
fs.writeFileSync(certPath, cert.cert);

console.log("Создан сертификат: certs/cert.crt, certs/cert.key");
console.log("Домены и IP в сертификате:", domains.join(", "));
