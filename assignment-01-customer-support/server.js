import express, { response } from "express"
import { ai, model } from "./01-sdk-client.js"
import { ALLOWED_TONES, buildSupportPrompt } from "./promptBuilder.js"

const app = express();
app.use(express.json())

// helperfunc for not empty string validation
function isNonEmptyString(value) {
    return typeof value == "string" && value.trim().length > 0
}

app.post("/support/reply", async (req, res) => {
    const { customerName, complaint, tone } = req.body ?? {}

    if (!isNonEmptyString(customerName)) {
        return res.status(400).json({
            error: "A non empty customername string is required"
        })
    }

    if (!isNonEmptyString(complaint)) {
        return res.status(400).json({
            error: "A non-empty complaint string is required",
        });
    }

    if (!isNonEmptyString(tone) || !ALLOWED_TONES.includes(tone.trim().toLowerCase())) {
        return res.status(400).json({
            error: `tone must be one of: ${ALLOWED_TONES.join(", ")}`,
        })
    }

    const normalizedTone = tone.trim().toLowerCase()

    try {
        const prompt = buildSupportPrompt({
            customerName, complaint, tone: normalizedTone
        })

        const result = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                temperature: 0.2
            }
        })

        const answer = result.text?.trim()

        if (!answer) {
            console.error("Gemini returned an empty respose")
            return res.status(502).json({
                error: "Ai Service returned an empty response"
            })

        }

        return res.status(200).json({ response: answer })
    } catch (error) {
        console.error("Gemini call failed ", error.message)
        return res.status(502).json({
            error: "Ai server failed "
        })

    }
})

const PORT=process.env.PORT || 8082

app.listen(PORT, () => {
  console.log(`Customer Support Assistant running on port ${PORT}`);
});