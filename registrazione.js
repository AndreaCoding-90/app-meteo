const supabaseUrl = "https://zetqnrhakbtrecdhhqax.supabase.co";
const supabaseKey = "sb_publishable_g0G3ge3fkL1R0LFRmVejJQ_YHQs7TaJ";
const supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey);


const inputEmail = document.getElementById("email");
const inputPassword = document.getElementById("password");
const inputConfermaPassword = document.getElementById("conferma-password");
const formRegistrazione = document.getElementById("form-registrazione");
const messaggioErrore = document.getElementById("messaggio-errore")
formRegistrazione.addEventListener("submit", async function(event) {
event.preventDefault()
const email = inputEmail.value;
const password = inputPassword.value;
const confermaPassword = inputConfermaPassword.value;  
if (password !== confermaPassword) {
    messaggioErrore.textContent = "Le password non coincidono"
} else {
    messaggioErrore.textContent = "";
    const { data, error } = await supabaseClient.auth.signUp({
    email: email,
    password: password
    })
    if (error !== null) {
    messaggioErrore.textContent = error.message; 
} else {
    messaggioErrore.textContent = "Registrazione effettuata! Controlla la tua email per confermare l'account.";
}
}
    
}) ;