const express = require("express");
const app = express();
const PORT = 8080;

const hbs = require("hbs");
const path = require("path");

// Configuration de Handlebars pour Express
app.set("view engine", "hbs"); // On définit le moteur de template que Express va utiliser
app.set("views", path.join(__dirname, "views")); // On définit le dossier des vues (dans lequel se trouvent les fichiers .hbs)
hbs.registerPartials(path.join(__dirname, "views", "partials"));

const { eq } = require("drizzle-orm");

app.use(express.static("public"));
app.use(express.urlencoded({extended: true}));

const db = require("./db");
const { gamesTable } = require("./db/schema");
const { nationality } = require("./db/schema");
const { tagsTable } = require("./db/schema");
const { editorsTable } = require("./db/schema");
const { desc } = require("drizzle-orm");
const { features } = require("process");

app.get("/", async (req, res) => {
    const FiveBestRateGame = await db
        .select()
        .from(gamesTable)
        .orderBy(desc(gamesTable.mark))
        .limit(5);
    res.render("index", { FiveBestRateGame });
});

app.get("/addgame", async (req,res) =>{
    const Tags = await db
        .select()
        .from(tagsTable);
    const Editors = await db
        .select()
        .from(editorsTable);
    res.render("games/addgame.hbs", {Tags , Editors});
})

app.get("/addeditor", async (req,res) =>{
    const Natio = await db
        .select()
        .from(nationality);
    res.render("games/addeditor.hbs", {Natio});
})

app.get("/addtag", async (req,res) =>{
    res.render("games/addtag.hbs");
})

app.post("/addingGame", async (req,res) =>{
    const {
        GName,
        GDate,
        GPegi,
        GMark,
        GDesc,
        GEditor
    } = req.body;
    await db.insert(gamesTable).values({
        editorID: GEditor,
        releaseDate: GDate,
        name: GName,
        PEGI: GPegi,
        mark: GMark,
        description: GDesc
    });
    res.redirect("/");
})

app.post("/addingEditor", async (req,res) =>{
    const {
        EName,
        EDate,
        ENatio
    } = req.body;
    await db.insert(editorsTable).values({
        birthDate: EDate,
        name: EName,
        nationality: ENatio
    });
    res.redirect("/");
})

app.post("/addingTag", async (req,res) =>{
    const {
        TFeature
    } = req.body;
    await db.insert(tagsTable).values({
        feature: TFeature
    });
    res.redirect("/");
})

app.get("/delete/game/:id", async (req,res) =>{
    await db.delete(gamesTable).where(eq(gamesTable.id, req.params.id));
    res.redirect("/");
})

app.get("/delete/tag/:id", async (req,res) =>{
    await db.delete(gamesTable).where(eq(tagsTable.id, req.params.id));
    res.redirect("/");
})

app.get("/delete/editor/:id", async (req,res) =>{
    await db.delete(gamesTable).where(eq(editorsTable.id, req.params.id));
    res.redirect("/");
})

app.listen(PORT, () => {
    console.log(`Server is running on port : ${PORT}`);
});
