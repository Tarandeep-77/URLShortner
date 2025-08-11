// This Set keeps all short URL IDs to update their clicks later
const urlIds = new Set(); // To store all short URL IDs

// Handle shorten button click
document.getElementById('shortenBtn').addEventListener('click', async (event) => {
    event.preventDefault();     // Stop page from reloading

    const urlInput = document.getElementById('urlInput');
    const urlValue = urlInput.value;

    if (!urlValue) {
        alert("Please enter a URL");
        return;
    }


    try {
          // Send URL to server to get short URL
        const res = await fetch("http://localhost:8000/url", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ url: urlValue }),
        });

        const data = await res.json();
        const shortUrl = data.id;       // Short URL id

        urlInput.value = "";

        // Get clicks count for new short URL
        const analyticsRes = await fetch(`/url/analytics/${shortUrl}`);
        const analyticsData = await analyticsRes.json();

        // Add a new row in the table with URL info and clicks
        const tableBody = document.getElementById('urlTableBody');
        const newRow = document.createElement('tr');
        newRow.innerHTML = `
            <td>${urlValue}</td>
            <td><a href="/${shortUrl}">/${shortUrl}</a></td>
            <td id="clicks-${shortUrl}">${analyticsData.totalClicks}</td>
        `;
        tableBody.appendChild(newRow);

         // Add this short URL id to Set for auto updating clicks
        urlIds.add(shortUrl);

    } catch (err) {
        console.error("Error creating short URL:", err);
    }
});

// When page loads, get all existing URLs and show in table
window.addEventListener("DOMContentLoaded", async () => {
    try {
        const res = await fetch("/url/all");
        const data = await res.json();

        const tableBody = document.getElementById('urlTableBody');
        tableBody.innerHTML = '';

        data.forEach(entry => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${entry.originalURL}</td>
                <td><a href="/${entry.shortId}">/${entry.shortId}</a></td>
                <td id="clicks-${entry.shortId}">${entry.clicks}</td>
            `;
            tableBody.appendChild(row);

            // Add to Set for live click updates
            urlIds.add(entry.shortId);
        });

    } catch (err) {
        console.error("Error loading URLs:", err);
    }
});

// To update all click counts
setInterval(async () => {
    for (const id of urlIds) {
        try {
            const res = await fetch(`/url/analytics/${id}`);
            const data = await res.json();
            const clicksEl = document.getElementById(`clicks-${id}`);
            if (clicksEl) {
                clicksEl.innerText = `${data.totalClicks}`;
            }
        } catch (err) {
            console.error(`Failed to update clicks for ${id}:`, err);
        }
    }
}, 3000);
