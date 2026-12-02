const express = require("express");
const app = express();
const PORT = 8080;

const hbs = require("hbs");
const path = require("path");

// Configuration de Handlebars pour Express
app.set("view engine", "hbs"); // On définit le moteur de template que Express va utiliser
app.set("views", path.join(__dirname, "views")); // On définit le dossier des vues (dans lequel se trouvent les fichiers .hbs)
hbs.registerPartials(path.join(__dirname, "views", "partials"));

hbs.registerHelper('eq', function (a, b){
    return a === b;
});
hbs.registerHelper('formatDate', function(date) {
    if(!date)
        return '';
    return new Date(date).toISOString().split('T')[0];
});

app.use(express.static("public"));
app.use(express.urlencoded({extended: true})); //Utile pour recuperer les valeurs des posts

const db = require("./db");
const { gamesTable, gameTags, editorsTable } = require("./db/schema");
const { desc, eq } = require("drizzle-orm");

app.get("/", async (req, res) => {
    const FiveBestRateGame = await db
        .select()
        .from(gamesTable)
        .orderBy(desc(gamesTable.mark))
        .limit(5);
    res.render("index", { FiveBestRateGame });
});

/////Modification/////
//Affichage des modifications
const {tagsTable} = require("./db/schema");
app.get("/modify", async (req, res) => {
    const allTag = await db
        .select()
        .from(tagsTable);

    const allGame = await db
        .select()
        .from(gamesTable);

    const allEditor = await db
        .select()
        .from(editorsTable);

    res.render("modification/modify", {allTag, allGame, allEditor});
});


//Interface de modification des tags
app.get("/modifyTag/:id", async(req, res) => {
    const currentFeature = await db
        .select({feature: tagsTable.feature})
        .from(tagsTable)
        .where(eq(tagsTable.id, req.params.id));
    res.render("modification/tagModification", {currentFeature});
});
//Modification des tags dans la base et redirection
app.post("/modifyTag/:id", async(req, res) => {
    const modify = await db 
        .update(tagsTable)
        .set({feature: req.body.feature})
        .where(eq(tagsTable.id, req.params.id));
    res.status(201).redirect('/');
});


//Interface de modification des jeux
app.get("/modifyGame/:id", async (req,res) => {
    const currentGame = await db 
        .select({name: gamesTable.name,
            editorID: gamesTable.editorID,
            releaseDate: gamesTable.releaseDate,
            PEGI: gamesTable.PEGI,
            mark: gamesTable.mark,
            description: gamesTable.description
        })
        .from(gamesTable)
        .where(eq(gamesTable.id, req.params.id));

    const allEditor = await db
        .select()
        .from(editorsTable);

    res.render("modification/gameModification", {currentGame, allEditor});
});

//Modification des jeux dans la base
app.post("/modifyGame/:id", async(req, res)=> {
    const modify = await db 
        .update(gamesTable)
        .set({releaseDate: req.body.releaseDate,
            editorID: req.body.editor,
            name: req.body.name,
            PEGI: req.body.pegi,
            mark: req.body.mark,
            description: req.body.description
        })
        .where(eq(gamesTable.id, req.params.id));

    res.status(201).redirect("/");
});



//Interface de modification des editeurs
const {nationality} = require("./db/schema");
app.get("/modifyEditor/:id", async(req, res) => {
    const currentEditor = await db  
        .select()
        .from(editorsTable)
        .where(eq(editorsTable.id, req.params.id));

    const allNationality = await db
        .select()
        .from(nationality);
        

    res.render("modification/editorModification", {currentEditor, allNationality});
});

//Modification des editeurs dans la base
app.post("/modifyEditor/:id", async (req,res) => {
    const modify = await db
        .update(editorsTable)
        .set({name: req.body.name,
            birthDate: req.body.birthdate,
            nationality: req.body.nationality
        })
        .where(eq(editorsTable.id, req.params.id));

    res.status(201).redirect("/");
});

app.listen(PORT, () => {
    console.log(`Server is running on port : ${PORT}`);
});
