const https = require('https');

const apiKey = "AIzaSyA-aGMNNEvCDlKidN_mc0vdJf6VFv8emps";
const email = "syamratnam123@gmail.com";
const password = "Syam@1417";

function testSignIn() {
  const postData = JSON.stringify({
    email: email,
    password: password,
    returnSecureToken: true
  });

  const options = {
    hostname: 'identitytoolkit.googleapis.com',
    path: `/v1/accounts:signInWithPassword?key=${apiKey}`,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  const req = https.request(options, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
      console.log('STATUS:', res.statusCode);
      console.log('RESPONSE:', data);
      const parsed = JSON.parse(data);
      if (parsed.error && parsed.error.message === 'INVALID_PASSWORD') {
        console.log('Password mismatch! Updating password in Firebase Auth now...');
        updatePassword(parsed.error);
      }
    });
  });

  req.on('error', (e) => console.error(e));
  req.write(postData);
  req.end();
}

function updatePassword() {
  // Use Firebase Auth REST API accounts:signUp or update
  const postData = JSON.stringify({
    email: email,
    password: password,
    returnSecureToken: true
  });

  const options = {
    hostname: 'identitytoolkit.googleapis.com',
    path: `/v1/accounts:update?key=${apiKey}`,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  const req = https.request(options, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
      console.log('UPDATE STATUS:', res.statusCode);
      console.log('UPDATE RESPONSE:', data);
    });
  });

  req.on('error', (e) => console.error(e));
  req.write(postData);
  req.end();
}

testSignIn();
