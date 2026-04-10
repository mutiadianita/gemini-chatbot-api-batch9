// script.js

// Select DOM elements
const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const themeToggle = document.getElementById('theme-toggle');

// Store conversation history
let conversation = [];

// Function to parse simple markdown to HTML
function parseMarkdown(text) {
  // Replace **bold** with <strong>bold</strong>
  text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  // Replace *italic* with <em>italic</em>
  text = text.replace(/\*(.*?)\*/g, '<em>$1</em>');
  // Replace newlines with <br>
  text = text.replace(/\n/g, '<br>');
  // Handle bullet points: lines starting with *
  const lines = text.split('<br>');
  const parsedLines = lines.map(line => {
    if (line.trim().startsWith('*')) {
      return '<li>' + line.trim().substring(1).trim() + '</li>';
    }
    return line;
  });
  if (parsedLines.some(line => line.startsWith('<li>'))) {
    return '<ul>' + parsedLines.join('') + '</ul>';
  }
  return parsedLines.join('<br>');
}

// Function to add a message to the chat box
function addMessage(role, text) {
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${role}`;
  messageDiv.innerHTML = parseMarkdown(text);
  chatBox.appendChild(messageDiv);
  // Auto-scroll to the bottom
  chatBox.scrollTop = chatBox.scrollHeight;
}

// Function to replace the last bot message
function replaceLastBotMessage(newText) {
  const botMessages = chatBox.querySelectorAll('.message.bot');
  if (botMessages.length > 0) {
    const lastBotMessage = botMessages[botMessages.length - 1];
    lastBotMessage.innerHTML = parseMarkdown(newText);
  }
}

// Toggle dark mode
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  themeToggle.textContent = document.body.classList.contains('dark') ? 'Toggle Light Mode' : 'Toggle Dark Mode';
});

// Function to parse simple markdown to HTML
function parseMarkdown(text) {
  // Replace **bold** with <strong>bold</strong>
  text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  // Replace *italic* with <em>italic</em>
  text = text.replace(/\*(.*?)\*/g, '<em>$1</em>');
  // Replace newlines with <br>
  text = text.replace(/\n/g, '<br>');
  // Handle bullet points: lines starting with *
  const lines = text.split('<br>');
  const parsedLines = lines.map(line => {
    if (line.trim().startsWith('*')) {
      return '<li>' + line.trim().substring(1).trim() + '</li>';
    }
    return line;
  });
  if (parsedLines.some(line => line.startsWith('<li>'))) {
    return '<ul>' + parsedLines.join('') + '</ul>';
  }
  return parsedLines.join('<br>');
}

// Function to add a message to the chat box
function addMessage(role, text) {
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${role}`;
  messageDiv.innerHTML = parseMarkdown(text);
  chatBox.appendChild(messageDiv);
  // Auto-scroll to the bottom
  chatBox.scrollTop = chatBox.scrollHeight;
}

// Function to replace the last bot message
function replaceLastBotMessage(newText) {
  const botMessages = chatBox.querySelectorAll('.message.bot');
  if (botMessages.length > 0) {
    const lastBotMessage = botMessages[botMessages.length - 1];
    lastBotMessage.innerHTML = parseMarkdown(newText);
  }
}

// Handle form submission
chatForm.addEventListener('submit', function(event) {
  event.preventDefault();
  
  const userMessage = userInput.value.trim();
  if (!userMessage) return;
  
  // Add user message to the chat box
  addMessage('user', userMessage);
  
  // Add to conversation history
  conversation.push({ role: 'user', text: userMessage });
  
  // Show temporary "Thinking..." message
  addMessage('bot', 'Thinking...');
  
  // Clear input
  userInput.value = '';
  
  // Send POST request to /api/chat
  fetch('/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ conversation })
  })
  .then(response => {
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  })
  .then(data => {
    if (data.result) {
      // Replace "Thinking..." with AI response
      replaceLastBotMessage(data.result);
      // Add to conversation history
      conversation.push({ role: 'model', text: data.result });
    } else {
      // Handle case where no result is provided
      replaceLastBotMessage('Sorry, no response received.');
    }
  })
  .catch(error => {
    console.error('Error:', error);
    // Replace "Thinking..." with error message
    replaceLastBotMessage('Failed to get response from server.');
  });
});
