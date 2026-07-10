export default async function handler(req, res) {
    // Only allow POST requests
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { image_file_b64 } = req.body;

        if (!image_file_b64) {
            return res.status(400).json({ error: 'Missing image data' });
        }

        const apiKey = process.env.REMOVE_BG_API_KEY;
        
        if (!apiKey) {
            return res.status(500).json({ error: 'Server configuration error: Missing API Key' });
        }

        // Strip the data URI prefix (e.g., data:image/png;base64,) from the frontend
        const base64Data = image_file_b64.replace(/^data:image\/\w+;base64,/, "");

        // Call remove.bg API
        const response = await fetch('https://api.remove.bg/v1.0/removebg', {
            method: 'POST',
            headers: {
                'X-Api-Key': apiKey,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                image_file_b64: base64Data,
                size: 'auto'
            })
        });

        if (!response.ok) {
            const errData = await response.json();
            const errorMessage = errData.errors && errData.errors[0] ? errData.errors[0].title : 'Failed to communicate with remove.bg';
            throw new Error(errorMessage);
        }

        const data = await response.json();
        
        // Return the processed base64 image back to the frontend
        return res.status(200).json({ result_b64: data.data.result_b64 });

    } catch (error) {
        console.error("API Error:", error);
        return res.status(500).json({ error: error.message });
    }
}
