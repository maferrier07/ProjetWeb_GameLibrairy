// Cette fonction s'active lorsque l'on click sur le document
// Elle permet d'éviter le rechargement lorsque l'on click sur un pin.
document.addEventListener("click", async (event) => {
    // On récupère le Pin le plus proche du click
    const pin = event.target.closest(".pin");
    // Si il n'y as pas de pin en parent de cet éléments on ne fait rien
    if (!pin) return;

    // Ici on empêche le rechargement de la page
    event.preventDefault();

    try {
        // On crée une Promise qui permet de rester sur la page et de faire appelle à la méthode POST sur l'url de pin du jeu
        // La méthode fetch permet d'envoyer des requetes http asynchrone
        const response = await fetch(`/games/${pin.dataset.id}/pin`, {
            method: "POST",
        });
        // On regarde si la requete c'est bien passé
        if (!response.ok) throw new Error("Erreur serveur");

        // On récupère la reponse depuis la requete qui c'est effetué en arrière plan
        const { isPin } = await response.json();

        // On active ou on desactive le style pour voir si le jeu est accroché ou non
        pin.querySelector("svg").classList.toggle("isPin", isPin);
        
        // Seulement lorsque l'on ne veut que le jeu n'apparaisse plus sur la page lorsqu'il n'est plus pin
        if (!isPin) {
            // Le point d'interrogation passe outre les erreurs lors que pin.closest(".gameCardToEraseWhenNotPin") renvoie quelque choses de null
            pin.closest(".gameCardToEraseWhenNotPin")?.remove();
        }
    } catch (error) {
        console.error("Impossible de modifier le pin :", error);
    }
});