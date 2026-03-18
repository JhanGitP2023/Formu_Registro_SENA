/**
 * Script de validación y envío de datos
 * Proyecto: Registro Seguro con Node.js y SQL Server
 * Autor: Jhan Muñoz
 */

document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("registroForm");

    // Referencias a los campos
    const nombre = document.getElementById("nombre");
    const apellido = document.getElementById("apellido");
    const edad = document.getElementById("edad");
    const email = document.getElementById("email");
    const password = document.getElementById("password");
    const confirmPassword = document.getElementById("confirmPassword");

    // Expresión regular para contraseña segura
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{10,}$/;

    // --- Funcionalidad Mostrar/Ocultar Contraseña ---
    const togglePasswordButtons = document.querySelectorAll(".toggle-password");
    togglePasswordButtons.forEach(button => {
        button.addEventListener("click", function (event) {
            event.preventDefault();
            const targetId = this.getAttribute("data-target");
            const input = document.getElementById(targetId);
            
            if (input.type === "password") {
                input.type = "text";
                this.textContent = "🙈";
            } else {
                input.type = "password";
                this.textContent = "👁️";
            }
        });
    });

    // --- Validación y Envío ---
    form.addEventListener("submit", async function (event) {
        event.preventDefault(); // Detiene el envío tradicional
        
        let valid = true;

        // Limpiar errores previos
        document.querySelectorAll(".error").forEach(e => e.textContent = "");

        // Validaciones de lógica (Nombre, Apellido, Edad, Email)
        if (nombre.value.length < 1 || nombre.value.length > 15) {
            document.getElementById("errorNombre").textContent = "Nombre inválido (1-15 caracteres).";
            valid = false;
        }

        if (apellido.value.length < 2 || apellido.value.length > 15) {
            document.getElementById("errorApellido").textContent = "Apellido inválido (2-15 caracteres).";
            valid = false;
        }

        if (edad.value < 18 || edad.value > 50) {
            document.getElementById("errorEdad").textContent = "La edad debe estar entre 18 y 50 años.";
            valid = false;
        }

        // Validación de Género
        const generoSeleccionado = document.querySelector("input[name='genero']:checked");
        if (!generoSeleccionado) {
            document.getElementById("errorGenero").textContent = "Seleccione un género.";
            valid = false;
        }

        // Validación de Contraseña
        if (!passwordRegex.test(password.value)) {
            document.getElementById("errorPassword").textContent = "No cumple con los requisitos de seguridad.";
            valid = false;
        }

        if (password.value !== confirmPassword.value) {
            document.getElementById("errorConfirmPassword").textContent = "Las contraseñas no coinciden.";
            valid = false;
        }

        // --- ENVÍO AL BACKEND (Node.js) ---
        if (valid) {
            const formData = {
                nombres: nombre.value,
                apellidos: apellido.value,
                edad: parseInt(edad.value),
                email: email.value,
                genero: generoSeleccionado.value,
                password: password.value // Se encriptará en el servidor con bcrypt
            };

            try {
                const response = await fetch('http://localhost:3000/registrar', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });

                const result = await response.json();

                if (result.success) {
                    alert("¡Registro exitoso! Los datos se guardaron de forma segura.");
                    form.reset();
                } else {
                    alert("Error al registrar: " + result.message);
                }
            } catch (error) {
                console.error("Error de conexión:", error);
                alert("No se pudo conectar con el servidor. Verifica que Node.js esté corriendo.");
            }
        }
    });

    // Validación en tiempo real para coincidencia de claves
    confirmPassword.addEventListener("input", function() {
        const errorConfirm = document.getElementById("errorConfirmPassword");
        errorConfirm.textContent = (password.value !== confirmPassword.value) ? "Las contraseñas no coinciden" : "";
    });
});

// Dentro del bloque: if (valid) { ... }
if (valid) {
    const datosFormulario = {
        nombres: nombre.value,
        apellidos: apellido.value,
        edad: parseInt(edad.value),
        email: email.value,
        genero: document.querySelector("input[name='genero']:checked").value,
        password: password.value
    };

    fetch('http://localhost:3000/registrar', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(datosFormulario)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert("Usuario guardado en la base de datos con éxito.");
            form.reset(); // Limpia el formulario
        } else {
            alert("Error: " + data.message);
        }
    })
    .catch(error => {
        console.error("Error al conectar con el servidor:", error);
        alert("No se pudo conectar con el servidor.");
    });
}