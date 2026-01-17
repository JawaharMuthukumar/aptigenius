
# AptiGenius Local Setup

To run this project locally on your machine, follow these steps:

## 1. Prerequisites
- Install **Node.js** (v18 or higher) from [nodejs.org](https://nodejs.org/).

## 2. Setup
1. Download all the files into a single folder.
2. Open that folder in **VS Code**.
3. Open the terminal in VS Code (`Ctrl + ` ` or `Cmd + ` `).
4. Run the following command to install dependencies:
   ```bash
   npm install
   ```

## 3. Configure API Key
Since this app uses the Gemini API, you need to provide your key.
1. Create a new file in the root folder named `.env`
2. Add this line to the file (replace with your actual key):
   ```
   VITE_API_KEY=your_gemini_api_key_here
   ```
   *Note: Our `vite.config.ts` is set up to inject `process.env.API_KEY` for compatibility.*

## 4. Run the App
Start the local development server:
```bash
npm run dev
```
The app will automatically open in your browser at `http://localhost:3000`.

## 5. Sharing with others
When sharing the code:
- **Do not** share your `.env` file (keep your API key private).
- Others will need to repeat the `npm install` and `npm run dev` steps on their own machines.
