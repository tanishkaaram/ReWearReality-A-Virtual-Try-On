
export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({ error: "Method not allowed" });
    }

    try {
        const { image_file_b64 } = req.body;

        if (!image_file_b64) {
            return res.status(400).json({ error: "Missing image data" });
        }

        const apiKey = process.env.POOF_100FREE_API_KEY;

        if (!apiKey) {
            return res.status(500).json({ error: "Missing Poof API key" });
        }

        const base64Data = image_file_b64.replace(
            /^data:image\/\w+;base64,/,
            ""
        );

        const imageBuffer = Buffer.from(base64Data, "base64");

        const formData = new FormData();

        formData.append(
            "image_file",
            new Blob([imageBuffer], { type: "image/png" }),
            "clothing.png"
        );

        const response = await fetch(
            "https://api.poof.bg/v1/remove",
            {
                method: "POST",
                headers: {
                    "x-api-key": apiKey
                },
                body: formData
            }
        );

        if (!response.ok) {
            const errorText = await response.text();
            console.error("Poof error:", response.status, errorText);

            return res.status(response.status).json({
                error: `Poof API error: ${response.status} - ${errorText}`
            });
        }

        const resultBuffer = Buffer.from(
            await response.arrayBuffer()
        );

        return res.status(200).json({
            result_b64: resultBuffer.toString("base64")
        });

    } catch (error) {
        console.error("Background removal error:", error);

        return res.status(500).json({
            error: error.message
        });
    }
}
