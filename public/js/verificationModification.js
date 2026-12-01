//Vérification des modifications des jeux 
const modifyGameForm = document.getElementById("modifyGameForm");
modifyGameForm.addEventListener("submit", function(event) {
    const allPegi = [3, 7, 12, 16, 18];
    const pegi = document.getElementById("pegi");
    if (allPegi.includes(Number(pegi.value)))
        return;
    alert("Le PEGI doit être 3, 7, 12, 16, 18");
    event.preventDefault();
});