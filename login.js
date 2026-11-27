const supabaseUrl = "https://zetqnrhakbtrecdhhqax.supabase.co";
const supabaseKey = "sb_publishable_g0G3ge3fkL1R0LFRmVejJQ_YHQs7TaJ";
const supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey);


const inputEmail = document.getElementById("email");
const inputPassword = document.getElementById("password");
const formLogin = document.getElementById("form-login");
const messaggioErrore = document.getElementById("messaggio-errore")

formLogin.addEventListener("submit", async function(event) {
event.preventDefault()
const email = inputEmail.value;
const password = inputPassword.value;

 const { data, error } = await supabaseClient.auth.signInWithPassword({
   email: email,
    password: password 
 })
 if (error !== null) {
    messaggioErrore.textContent = error.message; 
} else {
    messaggioErrore.textContent =""
    window.location.href = "index.html";
}
})