import "dotenv/config"

import { GoogleGenAI } from "@google/genai"

if(!process.env.GEMINI_API_KEY){
    throw new Error("Missing Gemini api key in .env !")
}
//gemini sdk client
export const ai=new GoogleGenAI({
    apiKey:process.env.GEMINI_API_KEY,
    httpOptions:{timeout:15000}
})

export const model=process.env.GEMINI_MODEL ||"gemini-2.5-flash"

console.log("Gemini client initialization with model ",model);


