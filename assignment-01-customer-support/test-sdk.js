import { ai,model } from "./01-sdk-client.js";
const result=await ai.models.generateContent({
    model,
    contents:"Hi what is your name and what is the today's temperature in bengalore ? "
})
console.log(result.text)