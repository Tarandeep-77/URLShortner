const express = require('express');
const app = express();
const urlRoute = require('./routes/url')
const URL = require('./models/url')
const {connectToMongoDB} = require('./connect')
const path = require('path');

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use("/url",urlRoute);

app.get('/', (req, res) => {
  res.render('index');
});
app.get('/test',async(req,res)=>{
    const allUrls = await URL.find({});
})
app.get("/:shortId", async (req, res) => {
    const shortId = req.params.shortId;
    const entry = await URL.findOne({ shortId });

    if (!entry) {
        return res.status(404).send("URL not found");
    }
    entry.clicks++;
    entry.visitHistory.push({
        timeStamp: Date.now(),
    });

    await entry.save();

    console.log(`Redirecting ${shortId}. Clicks so far: ${entry.visitHistory.length}`);

    console.log(`Analytics requested for ${req.params.shortId}`);

    console.log("Clicks from backend:", entry.totalClicks);

    res.redirect(entry.redirectURL);
});
app.get('/getAllUrls', (req, res) => {
  const data = JSON.parse(fs.readFileSync('shorturl.json'));
  res.json(data);
});

connectToMongoDB('mongodb://localhost:27017/short-url')
.then(()=>{
    console.log("MongoDB connected")
})


app.listen(8000,()=>{
    console.log("Server is listening at port 8000");
})