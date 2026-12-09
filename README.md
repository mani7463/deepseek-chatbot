# DeepSeek Chat on Vercel

A small public web app where each visitor enters their own DeepSeek API key and chats with DeepSeek. The key is sent to the app's server route for the request and is not stored in a database or browser storage.

## Run locally

1. Install Node.js 20 or newer.
2. In this directory, run `npm install`.
3. Run `npm run dev` and open the local URL printed by Next.js.

No server-side API key setup is required because each visitor supplies their own key in the page.

## Deploy to Vercel

1. Push this directory to a GitHub repository.
2. In Vercel, choose **Add New → Project**, import the repository, and deploy with the detected Next.js defaults.
3. Share the resulting public URL. Each visitor needs their own DeepSeek API key and pays for their own DeepSeek usage.

The API route does not log request bodies and marks requests as non-cacheable. Add suitable rate limiting before exposing the endpoint to significant traffic.
