# Tools

Small utilities that run entirely in your browser. Nothing you type is sent anywhere.

- **Base64 encoder**: text to Base64, with a URL-safe option
- **Base64 decoder**: Base64 to text, standard or URL-safe, with or without padding
- **Password generator**: random passwords from the browser's cryptographic random source

## Use

Open **https://karthikpds.github.io/Tools/**

To use the tools offline, download or clone the repo and open `index.html` in a browser. There is nothing to install or build.

## Add a tool

Create a folder with an `index.html`, link `../assets/style.css`, and add it to the list in the main `index.html`.

## Test

With Node.js 20 or later:

```bash
node --test
```
