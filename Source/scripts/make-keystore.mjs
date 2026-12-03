// Creates a fresh, app-specific RELEASE keystore (JKS, RSA 4096, 30+ years). Never reuse a debug key.
import {execFileSync} from 'child_process'; import crypto from 'crypto'; import fs from 'fs'; import path from 'path';
const dir = path.resolve(process.argv[2] || '../Keystore'); fs.mkdirSync(dir, {recursive: true}); const jks = path.join(dir, 'empire-of-nations-release.jks');
if (fs.existsSync(jks)) { console.log('keystore exists, not overwriting'); process.exit(0); }
const rp = () => crypto.randomBytes(18).toString('base64').replace(/[^A-Za-z0-9]/g, 'x').slice(0, 24); const sp = rp(), kp = rp(), alias = 'eon-release';
execFileSync('keytool', ['-genkeypair', '-keystore', jks, '-storetype', 'JKS', '-alias', alias, '-keyalg', 'RSA', '-keysize', '4096', '-sigalg', 'SHA256withRSA', '-validity', '10950', '-storepass', sp, '-keypass', kp, '-dname', 'CN=Hamid Yarali, OU=Empire of Nations, O=Hamid Yarali'], {stdio: 'inherit'});
fs.writeFileSync(path.join(dir, 'keystore.properties'), `storeFile=${path.basename(jks)}\nstorePassword=${sp}\nkeyAlias=${alias}\nkeyPassword=${kp}\n`);
console.log('keystore created');
