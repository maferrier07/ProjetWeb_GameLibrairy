document.addEventListener("click", async (event) => {
    const pin = event.target.closest(".pin");
    if (!pin) return;
e
    event.preventDefault();

    try {
        const response = await fetch(`/games/${pin.dataset.id}/pin`, {
            method: "POST",
        });
        if (!response.ok) throw new Error("Erreur serveur");

        const { isPin } = await response.json();

        pin.querySelector("svg").classList.toggle("isPin", isPin);

        if (!isPin) {
            pin.closest(".pinCard")?.remove();
        }
    } catch (error) {
        console.error("Impossible de modifier le pin :", error);
    }
});