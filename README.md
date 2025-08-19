# Cryptoger
End-To-End Encryption Based Messenger

// NodeJS Fullstack 🚀✨ //

## Client Shortcut

The **Cryptoger Web Client**:
* Interface based on modern React Technologies
* Components styled by SASS (SCSS) - CSS preprocessor
* Network built on Logpoll via APISLP (seсure proxy before connecting directly)
* Request Encrypted to **unique** binary chunks, using RSA & AES standards 
* Babel allows you to use the full functionality almost anywhere

### **Compilation**
The application is built via Webpack 5

Used **Babel** polyfills and TypeScript/React Presets

To compile application in the `production mode`

``` sh
npm run build
```

Start in the `developper mode` with source map and watch changes

``` sh
npm run watch
```
Also you can use native react compilation tools: [Client README.md](./client/README.md);

## Server preparation

* Self Server API - core of application, universal for use. Based on a 4096-bit RSA key pair to encrypt its responses and decrypt requests. Includes direct methods, protected proxy for them (APIS), Longpoll API and its proxy - APISLP;
* Like Client all request/response are secure by End-To-End Encryption;
* Server do not store/logging any user private data (like messages, search story etc.), only common service usage statistic
* Using MongoDB as NoSQL Data Base - MongoDB Server (e.g v4.2) is **required** for the successful launch and runtime of Server (crash otherwise);

### Start server:

To start server run it:

``` sh
node server.js
```