// Arreglo global para almacenar las tareas
let tasks = [];

// Elementos del DOM
const taskForm = document.getElementById('task-form');
const tasksList = document.getElementById('tasks-list');
const errorMessage = document.getElementById('error-message');
const noTasksMessage = document.getElementById('no-tasks-message');


//(Desafío 2: LocalStorage)


// Función para guardar el arreglo de tareas en localStorage
function saveTasks() {
    // Convierte el arreglo JavaScript a una cadena JSON para guardarlo
    localStorage.setItem('studentTasks', JSON.stringify(tasks));
}

// Función para cargar el arreglo de tareas desde localStorage
function loadTasks() {
    // Obtiene la cadena JSON de localStorage
    const storedTasks = localStorage.getItem('studentTasks');
    if (storedTasks) {
        // Si hay datos, los parsea de nuevo a un arreglo JavaScript
        tasks = JSON.parse(storedTasks);
    }
    // Dibuja la lista al cargar la aplicación
    renderTasks();
}



 // (Desafío 1: Criterios de Validación)


// Validación de campos no vacíos y fecha futura
function validateForm(materia, actividad, fecha) {
    errorMessage.textContent = ''; // Limpiar mensajes de error previos

    // 1. Validación de campos vacíos
    if (!materia.trim() || !actividad.trim() || !fecha.trim()) {
        errorMessage.textContent = 'Error: Todos los campos (Materia, Actividad y Fecha de Entrega) son obligatorios.';
        return false;
    }

    // 2. Validación de fecha futura
    const today = new Date();
    // Normalizar la fecha de hoy a medianoche para solo comparar el día
    today.setHours(0, 0, 0, 0); 
    const deliveryDate = new Date(fecha);
    
    // Si la fecha de entrega es anterior a hoy (deliveryDate < today)
    if (deliveryDate < today) {
        errorMessage.textContent = 'Error: La Fecha de Entrega no puede ser una fecha pasada.';
        return false;
    }

    return true; 
}

// Función principal para dibujar la tabla de tareas
function renderTasks() {
    tasksList.innerHTML = ''; // Limpiar la tabla antes de redibujar

    if (tasks.length === 0) {
        noTasksMessage.style.display = 'block';
        return;
    }
    noTasksMessage.style.display = 'none';

    tasks.forEach((task, index) => {
        const row = tasksList.insertRow();
        
        // Agregar una clase CSS si está completada para el efecto visual
        if (task.completed) {
            row.classList.add('completed-task');
        }

        // Columnas de la tarea
        row.insertCell().textContent = index + 1; // N.º correlativo
        row.insertCell().textContent = task.materia;
        row.insertCell().textContent = task.actividad;
        // Formatear la fecha para mejor lectura
        row.insertCell().textContent = new Date(task.fecha).toLocaleDateString('es-ES', { 
            year: 'numeric', month: 'short', day: 'numeric' 
        });
        
        // Columna Estado
        const statusCell = row.insertCell();
        statusCell.innerHTML = `<strong>${task.completed ? 'Completada' : 'Pendiente'}</strong>`;
        
        // Columna Acciones
        const actionsCell = row.insertCell();

        // Botón Marcar como completada (solo si está pendiente)
        if (!task.completed) {
            const completeBtn = document.createElement('button');
            completeBtn.textContent = 'Marcar Completada';
            completeBtn.classList.add('complete-btn');
            completeBtn.onclick = () => completeTask(index);
            actionsCell.appendChild(completeBtn);
        }
        
        // Botón Modificar
        const modifyBtn = document.createElement('button');
        modifyBtn.textContent = 'Modificar';
        modifyBtn.classList.add('modify-btn');
        modifyBtn.onclick = () => modifyTask(index);
        actionsCell.appendChild(modifyBtn);
        
        // Botón Eliminar
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Eliminar';
        deleteBtn.classList.add('delete-btn');
        deleteBtn.onclick = () => deleteTask(index);
        actionsCell.appendChild(deleteBtn);
    });
}

// Escuchador de eventos para el formulario (Agregar Tarea)
taskForm.addEventListener('submit', function(event) {
    event.preventDefault(); // Evitar el envío por defecto del formulario

    // Obtener los valores de los inputs
    const materia = document.getElementById('materia').value;
    const actividad = document.getElementById('actividad').value;
    const fecha = document.getElementById('fecha').value; // Formato YYYY-MM-DD

    // Ejecutar la validación
    if (!validateForm(materia, actividad, fecha)) {
        return; // Detener si la validación falla
    }

    // Crear el nuevo objeto tarea
    const newTask = {
        materia: materia,
        actividad: actividad,
        fecha: fecha,
        completed: false // Por defecto, una nueva tarea está pendiente
    };

    tasks.push(newTask); // Añadir al arreglo
    saveTasks();         // Guardar en localStorage
    renderTasks();       // Actualizar la lista en el DOM
    taskForm.reset();    // Limpiar el formulario
});

// Función para marcar una tarea como completada
function completeTask(index) {
    // Cambiar el estado 'completed' a true
    tasks[index].completed = true;
    saveTasks();   // Guardar en localStorage
    renderTasks(); // Actualizar la lista
}

// Función para eliminar una tarea
function deleteTask(index) {
    if (confirm(`¿Estás seguro de que quieres eliminar la tarea: "${tasks[index].actividad}"?`)) {
        // Eliminar 1 elemento a partir del índice dado
        tasks.splice(index, 1);
        saveTasks();   // Guardar en localStorage
        renderTasks(); // Actualizar la lista
    }
}

// Función para modificar una tarea
function modifyTask(index) {
    const task = tasks[index];
    
    // Usar 'prompt' para obtener los nuevos valores 
    const newMateria = prompt('Modificar Materia:', task.materia);
    const newActividad = prompt('Modificar Actividad:', task.actividad);
    const newFecha = prompt('Modificar Fecha de Entrega (YYYY-MM-DD):', task.fecha);

    // Si el usuario cancela alguno, no hacemos nada
    if (newMateria === null || newActividad === null || newFecha === null) {
        return;
    }

    // Validar los nuevos datos antes de guardar
    if (!validateForm(newMateria, newActividad, newFecha)) {
        alert('Modificación cancelada. Los nuevos datos no cumplen con las validaciones.');
        return;
    }

    // Aplicar las modificaciones
    task.materia = newMateria;
    task.actividad = newActividad;
    task.fecha = newFecha;
    
    saveTasks();   // Guardar en localStorage
    renderTasks(); // Actualizar la lista
}

//Iniciar la aplicación: Cargar las tareas al inicio
document.addEventListener('DOMContentLoaded', loadTasks);