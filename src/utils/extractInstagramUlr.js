function extractInstagramUrl(text) {
    const instagramReelRegex = /^https?:\/\/(?:www\.)?instagram\.com\/reel\/[a-zA-Z0-9_-]+\/?(?:$|[?#])/;
    const match = text.match(instagramReelRegex)
    return match ? (match[0].startsWith('http') ? match[0] : 'https://' + match[0]) : null
};

module.exports = extractInstagramUrl