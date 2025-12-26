// script.js
// Minimal interactivity for tab switching and placeholder actions

document.addEventListener('DOMContentLoaded', function () {
  // Tab switching
  const tabs = document.querySelectorAll('.tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', function () {
      tabs.forEach(t => t.classList.remove('active'));
      this.classList.add('active');
      // Placeholder: You can add logic to switch feed content here
    });
  });

  // Placeholder for post button
  const postBtn = document.querySelector('.post-btn-small');
  if (postBtn) {
    postBtn.addEventListener('click', function () {
      alert("Post functionality will be added later.");
    });
  }

  // Placeholder for follow buttons
  const followBtns = document.querySelectorAll('.follow-btn');
  followBtns.forEach(btn => {
    btn.addEventListener('click', function () {
      alert("Follow functionality will be added later.");
    });
  });

  // Hamburger nav toggle
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const sidebar = document.querySelector('.sidebar');
  const overlay = document.getElementById('nav-overlay');
  function openSidebar() {
    sidebar.classList.add('open');
    overlay.classList.add('show');
    navMenu.classList.add('show');
  }
  function closeSidebar() {
    sidebar.classList.remove('open');
    overlay.classList.remove('show');
    navMenu.classList.remove('show');
  }
  if (navToggle && navMenu && sidebar && overlay) {
    navToggle.addEventListener('click', function () {
      if (sidebar.classList.contains('open')) {
        closeSidebar();
      } else {
        openSidebar();
      }
    });
    navToggle.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        if (sidebar.classList.contains('open')) {
          closeSidebar();
        } else {
          openSidebar();
        }
      }
    });
    overlay.addEventListener('click', closeSidebar);
  }

  const sidebarClose = document.getElementById('sidebar-close');
  if (sidebarClose) {
    sidebarClose.addEventListener('click', closeSidebar);
    sidebarClose.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        closeSidebar();
      }
    });
  }

  const sections = [
    'home', 'premium', 'post', 'story', 'message', 'notifications', 'settings', 'profile', 'logout', 'more'
  ];
  const showSection = (section) => {
    sections.forEach(s => {
      const sec = document.getElementById('section-' + s);
      if (sec) sec.style.display = (s === section) ? 'block' : 'none';
      if (sec) sec.classList.toggle('active', s === section);
      const btn = document.getElementById('nav-' + s);
      if (btn) btn.classList.toggle('active', s === section);
    });
  };
  // SPA navigation, but skip 'more' button
  sections.forEach(s => {
    if (s === 'more') return; // Skip 'more' for default SPA switching
    const btn = document.getElementById('nav-' + s);
    if (btn) {
      btn.addEventListener('click', () => showSection(s));
    }
  });
  // Show default section
  showSection('home');

  // Chatbox logic
  const chatMessages = document.querySelector('.chatbox-messages');
  const chatInput = document.querySelector('.chatbox-input');
  const sendBtn = document.querySelector('.chatbox-send');
  const fileInput = document.querySelector('.chatbox-file-upload');
  const fileBtn = document.querySelector('.file-upload-btn');

  // Model Selection State
  let currentModel = 'chatgpt'; // Default
  const modelBtns = document.querySelectorAll('.chat-model-btn');
  const modelDeepSeek = document.getElementById('model-deepseek');
  const modelChatGPT = document.getElementById('model-chatgpt');

  function setActiveModel(model) {
    currentModel = model;
    modelBtns.forEach(btn => btn.classList.remove('active'));
    if (model === 'deepseek') {
      modelDeepSeek.classList.add('active');
      addMessage("Switched to DeepSeek. Please ensure you have a valid API Key.", 'ai');
    } else {
      modelChatGPT.classList.add('active');
      addMessage("Switched to ChatGPT.", 'ai');
    }
    // Save preference
    localStorage.setItem('chat_model_preference', model);
  }

  // Initialize model selection
  const savedModel = localStorage.getItem('chat_model_preference');
  if (savedModel) {
    setActiveModel(savedModel);
  } else {
    setActiveModel('chatgpt'); // Default
  }

  if (modelDeepSeek) {
    modelDeepSeek.addEventListener('click', () => setActiveModel('deepseek'));
  }
  if (modelChatGPT) {
    modelChatGPT.addEventListener('click', () => setActiveModel('chatgpt'));
  }

  // Show selected file names below the input
  let fileListDiv = document.createElement('div');
  fileListDiv.className = 'chatbox-file-list';
  fileListDiv.style.fontSize = '13px';
  fileListDiv.style.color = '#1d9bf0';
  fileListDiv.style.margin = '4px 0 0 0';
  chatInput.parentNode.insertBefore(fileListDiv, chatInput.nextSibling);

  // Initialize selectedFiles
  let selectedFiles = [];

  // Voice-to-Text (Speech Recognition)
  const voiceBtn = document.querySelector('.voice-to-text-btn');
  let recognition;
  if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    voiceBtn.addEventListener('click', function () {
      if (recognition) {
        recognition.start();
        voiceBtn.disabled = true;
        voiceBtn.style.opacity = 0.5;
      }
    });
    recognition.onresult = function (event) {
      const transcript = event.results[0][0].transcript;
      if (chatInput.value) {
        chatInput.value += ' ' + transcript;
      } else {
        chatInput.value = transcript;
      }
    };
    recognition.onend = function () {
      voiceBtn.disabled = false;
      voiceBtn.style.opacity = 1;
    };
    recognition.onerror = function () {
      voiceBtn.disabled = false;
      voiceBtn.style.opacity = 1;
    };
  } else {
    voiceBtn.title = 'Speech recognition not supported in this browser.';
    voiceBtn.disabled = true;
    voiceBtn.style.opacity = 0.5;
  }

  fileInput.addEventListener('change', function () {
    selectedFiles = Array.from(fileInput.files);
    if (selectedFiles.length > 0) {
      fileListDiv.textContent = selectedFiles.map(f => f.name).join(', ');
    } else {
      fileListDiv.textContent = '';
    }
  });
  fileBtn.addEventListener('click', function () {
    fileInput.click();
  });

  // Helper to add a message to the chat
  function addMessage(text, sender = 'user', files = []) {
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message ' + sender;
    if (text) {
      msgDiv.textContent = text;
    }
    if (files && files.length > 0) {
      const fileList = document.createElement('ul');
      fileList.style.margin = '8px 0 0 0';
      fileList.style.padding = '0 0 0 16px';
      fileList.style.listStyle = 'disc';
      files.forEach(file => {
        const li = document.createElement('li');
        li.textContent = file.name;
        fileList.appendChild(li);
      });
      msgDiv.appendChild(fileList);
    }
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  // Helper to add a loading indicator
  function addLoading() {
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'message ai';
    loadingDiv.textContent = 'Thinking...';
    loadingDiv.id = 'ai-loading';
    chatMessages.appendChild(loadingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }
  function removeLoading() {
    const loadingDiv = document.getElementById('ai-loading');
    if (loadingDiv) loadingDiv.remove();
  }

  // Send message (text and/or files)
  function sendMessage() {
    const text = chatInput.value.trim();
    if (!text && selectedFiles.length === 0) return;

    // Check for file upload (not supported in this simple demo version)
    if (selectedFiles.length > 0) {
      alert("File upload is currently disabled for stability. Please send text only.");
      selectedFiles = [];
      fileListDiv.textContent = '';
      fileInput.value = '';
    }

    addMessage(text, 'user');
    chatInput.value = '';
    addLoading();

    // Get API Key
    let apiKey = localStorage.getItem('openai_api_key') || OPENAI_API_KEY;
    if (!apiKey || apiKey === 'demo') {
      apiKey = prompt("Please enter your OpenAI (or DeepSeek) API Key:");
      if (apiKey) {
        localStorage.setItem('openai_api_key', apiKey);
      } else {
        removeLoading();
        addMessage("API Key is required to chat. Please try again.", 'ai');
        return;
      }
    }

    // Configure Endpoint and Model
    let endpoint = "https://api.openai.com/v1/chat/completions";
    let modelString = "gpt-3.5-turbo";

    if (currentModel === 'deepseek') {
      // DeepSeek API Endpoint (assuming OpenAI compatible)
      endpoint = "https://api.deepseek.com/chat/completions";
      modelString = "deepseek-chat";
    }

    // Prepare Payload
    const payload = {
      model: modelString,
      messages: [
        { role: "system", content: "You are a helpful assistant." },
        { role: "user", content: text }
      ]
    };

    fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(payload)
    })
      .then(async res => {
        if (!res.ok) {
          let errorMsg = `API Error (${res.status})`;
          try {
            const errorData = await res.json();
            if (errorData && errorData.error && errorData.error.message) {
              errorMsg += `: ${errorData.error.message}`;
            } else {
              errorMsg += `: ${res.statusText}`;
            }
          } catch (e) {
            errorMsg += `: ${res.statusText}`;
          }

          if (res.status === 401) {
            throw new Error("Invalid API Key. Please check your key.");
          }
          throw new Error(errorMsg);
        }
        return res.json();
      })
      .then(data => {
        removeLoading();
        if (data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) {
          addMessage(data.choices[0].message.content, 'ai');
        } else {
          addMessage('Sorry, I received an empty response.', 'ai');
        }
      })
      .catch((err) => {
        removeLoading();
        addMessage(`Error: ${err.message}`, 'ai');
        // Optional: Allow resetting key on error
        if (err.message.includes('Invalid API Key')) {
          localStorage.removeItem('openai_api_key');
        }
      });
  }

  sendBtn.addEventListener('click', sendMessage);
  chatInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  // Premium plan selection and billing toggle logic
  function updatePlanSelection(selectedCard) {
    document.querySelectorAll('.plan-card').forEach(card => {
      card.style.borderColor = '#e6ecf0';
      card.querySelector('.plan-radio').innerHTML = '';
    });
    selectedCard.style.borderColor = '#1d9bf0';
    selectedCard.querySelector('.plan-radio').innerHTML = `<span style='display:block; width:14px; height:14px; background:#1d9bf0; border-radius:50%; position:absolute; top:3px; left:3px;'></span>`;
  }
  function getSelectedPlan() {
    return document.querySelector('.plan-card[style*="border-color: #1d9bf0"]')?.getAttribute('data-plan') || 'Basic';
  }
  // Default select first plan
  document.addEventListener('DOMContentLoaded', function () {
    const firstCard = document.querySelector('.plan-card');
    if (firstCard) updatePlanSelection(firstCard);
  });
  document.addEventListener('click', function (e) {
    // Plan card selection
    if (e.target.classList.contains('plan-radio') || e.target.closest('.plan-card')) {
      const card = e.target.closest('.plan-card');
      if (card) updatePlanSelection(card);
    }
    // Billing toggle
    if (e.target.id === 'billing-annual' || e.target.id === 'billing-monthly') {
      document.getElementById('billing-annual').classList.remove('active');
      document.getElementById('billing-monthly').classList.remove('active');
      e.target.classList.add('active');
      // (Optional) Update prices here if you want dynamic switching
    }
    // Subscribe & Pay
    if (e.target.id === 'subscribe-pay-btn') {
      const selectedCard = document.querySelector('.plan-card[style*="border-color: #1d9bf0"]');
      const selectedPlan = getSelectedPlan();
      const billing = document.getElementById('billing-annual').classList.contains('active') ? 'Annual' : 'Monthly';
      // Get the displayed price from the selected card
      let pricePerMonth = selectedCard ? selectedCard.querySelector('.price-main').textContent.replace(/,/g, '') : '0';
      let total = '0.00';
      let period = '';
      let billedText = '';
      if (billing === 'Annual') {
        // Try to extract the yearly total from the card text
        const billedAnnuallyText = selectedCard ? selectedCard.innerText.match(/₹([\d,]+) billed annually/) : null;
        if (billedAnnuallyText && billedAnnuallyText[1]) {
          total = billedAnnuallyText[1].replace(/,/g, '');
        } else {
          total = (parseFloat(pricePerMonth) * 12).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        }
        period = 'per year';
        billedText = 'Billed annually';
      } else {
        total = parseFloat(pricePerMonth).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        period = 'per month';
        billedText = 'Billed monthly';
      }
      document.getElementById('premium-step-container').style.display = 'none';
      const premiumNextStep = document.getElementById('premium-next-step');
      premiumNextStep.style.display = 'block';
      // Payment form split view
      premiumNextStep.innerHTML = `
            <div style='display:flex; max-width:900px; margin:40px auto; background:#fff; border-radius:18px; box-shadow:0 2px 24px rgba(0,0,0,0.10); overflow:hidden;'>
              <div style='flex:1; background:#111; color:#fff; padding:40px 32px; min-width:320px;'>
                <button onclick='window.location.reload()' style='background:none; border:none; color:#fff; font-size:1.5rem; float:right; cursor:pointer;'>&times;</button>
                <h3 style='margin-top:32px;'>Subscribe to X Premium ${selectedPlan}</h3>
                <div style='font-size:2.2rem; font-weight:700; margin:24px 0 8px 0;'>₹${total} <span style='font-size:1.1rem; font-weight:400;'>${period}</span></div>
                <div style='margin-bottom:24px;'>X Premium ${selectedPlan}<br>${billedText}</div>
                <div style='margin-bottom:12px;'>Subtotal <span style='float:right;'>₹${total}</span></div>
                <div style='margin-bottom:12px;'>Tax <span style='float:right;'>Enter address to calculate</span></div>
                <div style='font-size:1.2rem; font-weight:700; margin-top:18px;'>Total due today <span style='float:right;'>₹${total}</span></div>
              </div>
              <div style='flex:1.2; background:#fff; color:#222; padding:40px 32px; min-width:340px;'>
                <h3 style='margin-bottom:18px;'>Pay with card</h3>
                <form onsubmit='return false;'>
                  <label>Email<br><input type='email' placeholder='email@example.com' style='width:100%;padding:10px;margin:6px 0 16px 0;border-radius:8px;border:1px solid #ccc;'></label><br>
                  <label>Card information<br><input type='text' placeholder='1234 1234 1234 1234' style='width:100%;padding:10px;margin:6px 0 8px 0;border-radius:8px;border:1px solid #ccc;'><br>
                  <input type='text' placeholder='MM / YY' style='width:48%;padding:10px;margin:0 2% 8px 0;border-radius:8px;border:1px solid #ccc;'>
                  <input type='text' placeholder='CVC' style='width:48%;padding:10px;margin:0 0 8px 0;border-radius:8px;border:1px solid #ccc;'></label><br>
                  <label>Cardholder name<br><input type='text' placeholder='Full name on card' style='width:100%;padding:10px;margin:6px 0 16px 0;border-radius:8px;border:1px solid #ccc;'></label><br>
                  <label>Country or region<br><select style='width:100%;padding:10px;margin:6px 0 16px 0;border-radius:8px;border:1px solid #ccc;'><option>India</option><option>Other</option></select></label><br>
                  <input type='text' placeholder='PIN' style='width:100%;padding:10px;margin:6px 0 16px 0;border-radius:8px;border:1px solid #ccc;'><br>
                  <label style='display:flex;align-items:center;gap:8px;'><input type='checkbox'> Save my information for faster checkout</label><br>
                  <label style='display:flex;align-items:center;gap:8px;'><input type='checkbox'> I'm purchasing as a business</label><br>
                  <button style='margin-top:24px; width:100%; background:#222; color:#fff; border:none; border-radius:32px; padding:16px 0; font-size:1.1rem; font-weight:700; cursor:pointer;'>Subscribe</button>
                </form>
                <div style='font-size:12px; color:#888; margin-top:18px;'>All payments for Paid Services are final and not refundable or exchangeable, except as required by applicable law. Misuse of X Premium such as fraud, spam, etc., will result in your account's off-boarding from the program, suspension from X, or other action as X may deem appropriate.</div>
              </div>
            </div>
            `;
    }
  });

  // --- SPA Profile/Edit Profile Logic ---
  const profileSection = document.getElementById('section-profile');
  const editProfileSection = document.getElementById('section-edit-profile');
  const editProfileBtn = document.getElementById('edit-profile-btn');
  const editProfileForm = document.getElementById('edit-profile-form');
  const bioTextarea = editProfileForm ? editProfileForm.querySelector('textarea[name="bio"]') : null;
  const bioCount = document.getElementById('bio-count');

  if (editProfileBtn && profileSection && editProfileSection) {
    editProfileBtn.addEventListener('click', function () {
      profileSection.style.display = 'none';
      editProfileSection.style.display = 'block';
    });
  }
  if (editProfileForm && profileSection && editProfileSection) {
    editProfileForm.addEventListener('submit', function (e) {
      e.preventDefault();
      // Get new values
      const bio = editProfileForm.elements['bio'].value;
      // Save bio to localStorage
      localStorage.setItem('user_profile_bio', bio);
      const name = editProfileForm.elements['gender'].form.querySelector('option:checked').textContent === 'Male' ? 'NAVIN.S' : 'NAVIN.S'; // You can add logic for name if you want
      const profileName = document.getElementById('profile-name');
      if (profileName) profileName.textContent = name;
      editProfileSection.style.display = 'none';
      profileSection.style.display = 'block';
    });
  }
  if (bioTextarea && bioCount) {
    const updateBioCount = () => {
      bioCount.textContent = bioTextarea.value.length;
    };
    bioTextarea.addEventListener('input', updateBioCount);
    updateBioCount();
  }

  // --- Profile Photo Modal Logic ---
  const profileImg = document.getElementById('profile-img');
  const photoModal = document.getElementById('profile-photo-modal');
  const uploadInput = document.getElementById('profile-img-upload');
  const removePhotoBtn = document.getElementById('remove-photo-btn');
  const cancelPhotoModal = document.getElementById('cancel-photo-modal');
  let defaultProfileImg = 'icons/icons8-home-32.png';

  if (profileImg && photoModal) {
    profileImg.addEventListener('click', function () {
      photoModal.style.display = 'flex';
    });
  }
  if (cancelPhotoModal && photoModal) {
    cancelPhotoModal.addEventListener('click', function () {
      photoModal.style.display = 'none';
    });
  }
  if (removePhotoBtn && profileImg && photoModal) {
    removePhotoBtn.addEventListener('click', function () {
      profileImg.src = defaultProfileImg;
      photoModal.style.display = 'none';
    });
  }
  if (uploadInput && profileImg && photoModal) {
    uploadInput.addEventListener('change', function (e) {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = function (evt) {
          profileImg.src = evt.target.result;
        };
        reader.readAsDataURL(file);
      }
      photoModal.style.display = 'none';
    });
  }

  // --- Persistent Bio Logic ---
  const profileBio = document.getElementById('profile-bio');
  const editProfileFormBio = editProfileForm ? editProfileForm.elements['bio'] : null;
  const BIO_KEY = 'user_profile_bio';
  function setProfileBio(bio) {
    if (profileBio) {
      if (bio && bio.trim() !== '') {
        profileBio.textContent = bio;
        profileBio.style.color = '#222';
      } else {
        profileBio.textContent = 'Write bio';
        profileBio.style.color = '#888';
      }
    }
  }
  // On page load, set bio from localStorage
  const savedBio = localStorage.getItem(BIO_KEY);
  setProfileBio(savedBio);
  if (editProfileFormBio) {
    if (savedBio) editProfileFormBio.value = savedBio;
    editProfileFormBio.addEventListener('input', function () {
      // Optionally update live count or preview
    });
  }

  // --- Persistent Profile Image Logic ---
  const PROFILE_IMG_KEY = 'user_profile_img';
  function setProfileImg(src) {
    if (profileImg) {
      profileImg.src = src || defaultProfileImg;
    }
  }
  // On page load, set profile image from localStorage
  const savedProfileImg = localStorage.getItem(PROFILE_IMG_KEY);
  setProfileImg(savedProfileImg);

  if (removePhotoBtn && profileImg && photoModal) {
    removePhotoBtn.addEventListener('click', function () {
      setProfileImg(defaultProfileImg);
      localStorage.removeItem(PROFILE_IMG_KEY);
      photoModal.style.display = 'none';
    });
  }
  if (uploadInput && profileImg && photoModal) {
    uploadInput.addEventListener('change', function (e) {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = function (evt) {
          setProfileImg(evt.target.result);
          localStorage.setItem(PROFILE_IMG_KEY, evt.target.result);
        };
        reader.readAsDataURL(file);
      }
      photoModal.style.display = 'none';
    });
  }

  // --- Custom nav bar logic for Post and More ---
  const navPostBtn = document.getElementById('nav-post');
  const navMoreBtn = document.getElementById('nav-more');
  const morePopup = document.getElementById('more-popup');

  if (navPostBtn) {
    navPostBtn.addEventListener('click', function (e) {
      e.preventDefault();
      if (typeof showSection === 'function') showSection('profile');
      setTimeout(() => {
        const shareBtn = document.getElementById('share-post-btn');
        if (shareBtn) shareBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100); // slight delay to ensure section is visible
    });
  }

  if (navMoreBtn && morePopup) {
    navMoreBtn.addEventListener('click', function (e) {
      e.preventDefault();
      // Position popup below the button
      const rect = navMoreBtn.getBoundingClientRect();
      morePopup.style.display = 'block';
      morePopup.style.left = (rect.left + window.scrollX) + 'px';
      morePopup.style.top = (rect.bottom + window.scrollY + 8) + 'px';
    });
    // Hide popup on click outside
    document.addEventListener('click', function (e) {
      if (!morePopup.contains(e.target) && e.target !== navMoreBtn) {
        morePopup.style.display = 'none';
      }
    });
    // Hide popup on option click
    morePopup.querySelectorAll('div').forEach(opt => {
      opt.addEventListener('click', function () {
        morePopup.style.display = 'none';
        // Optionally, handle settings/logout navigation here
        if (this.id === 'more-settings') showSection('settings');
        if (this.id === 'more-logout') showSection('logout');
      });
    });
  }

  // --- Post Modal and SPA Post Logic ---
  const sharePostBtn = document.getElementById('share-post-btn');
  const createPostModal = document.getElementById('create-post-modal');
  const selectFileBtn = document.getElementById('select-file-btn');
  const postFileInput = document.getElementById('post-file-input');
  const selectedFilesList = document.getElementById('selected-files-list');
  const createPostBtn = document.getElementById('create-post-btn');
  const cancelPostBtn = document.getElementById('cancel-post-btn');
  const postCaption = document.getElementById('post-caption');
  const postsSection = document.getElementById('profile-posts-section');

  const DEMO_USER = 'up_skill_hub'; // Replace with real user logic if available

  function showModal() {
    createPostModal.style.display = 'flex';
    selectedFilesList.textContent = '';
    postFileInput.value = '';
    postCaption.value = '';
  }
  function hideModal() {
    createPostModal.style.display = 'none';
  }
  if (sharePostBtn) sharePostBtn.onclick = showModal;
  if (cancelPostBtn) cancelPostBtn.onclick = hideModal;
  if (selectFileBtn) selectFileBtn.onclick = () => postFileInput.click();

  if (postFileInput) {
    postFileInput.onchange = function () {
      selectedFiles = Array.from(postFileInput.files);
      selectedFilesList.textContent = selectedFiles.map(f => f.name).join(', ');
    };
  }

  function getStoredPosts() {
    return JSON.parse(localStorage.getItem('profile_posts') || '[]');
  }
  function savePosts(posts) {
    localStorage.setItem('profile_posts', JSON.stringify(posts));
  }

  function renderPosts() {
    const posts = getStoredPosts();
    postsSection.innerHTML = '';
    posts.reverse().forEach((post, idx) => {
      const isLiked = post.likes.includes(DEMO_USER);
      const postDiv = document.createElement('div');
      postDiv.className = 'profile-post';
      // Header
      postDiv.innerHTML = `
                <div class="post-header">
                    <span class="post-username">${post.username}</span>
                    <span class="post-date">${new Date(post.date).toLocaleString()}</span>
                    ${post.username === DEMO_USER ? '<button class="delete-post-btn" title="Delete post">&times;</button>' : ''}
                </div>
                <div class="post-caption">${post.caption ? post.caption.replace(/</g, '&lt;') : ''}</div>
                <div class="post-media"></div>
                <div class="post-actions">
                    <button class="post-action-btn like-btn${isLiked ? ' liked' : ''}" aria-label="Like">
                        <span class="icon-svg">${isLiked ? `
                            <svg aria-label="Unlike" fill="none" height="24" viewBox="0 0 24 24" width="24"><path d="M16.792 3.904c-1.962 0-3.676 1.19-4.292 2.88-.616-1.69-2.33-2.88-4.292-2.88C5.01 3.904 3 5.914 3 8.292c0 4.418 4.418 7.418 8.292 10.708.36.308.888.308 1.248 0C16.582 15.71 21 12.71 21 8.292c0-2.378-2.01-4.388-4.208-4.388z" stroke="#ed4956" stroke-width="2"/></svg>
                        ` : `
                            <svg aria-label="Like" fill="none" height="24" viewBox="0 0 24 24" width="24"><path d="M16.792 3.904c-1.962 0-3.676 1.19-4.292 2.88-.616-1.69-2.33-2.88-4.292-2.88C5.01 3.904 3 5.914 3 8.292c0 4.418 4.418 7.418 8.292 10.708.36.308.888.308 1.248 0C16.582 15.71 21 12.71 21 8.292c0-2.378-2.01-4.388-4.208-4.388z" stroke="#262626" stroke-width="2"/></svg>
                        `}</span>
                        <span class="post-action-count">${post.likes.length}</span>
                    </button>
                    <button class="post-action-btn comment-btn" aria-label="Comment">
                        <span class="icon-svg">
                            <svg aria-label="Comment" fill="none" height="24" viewBox="0 0 24 24" width="24"><path d="M21.5 21.5l-4.35-4.35M12 19c-3.866 0-7-2.91-7-6.5S8.134 6 12 6s7 2.91 7 6.5c0 1.61-.77 3.09-2.05 4.23" stroke="#262626" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                        </span>
                        <span class="post-action-count">${post.comments.length}</span>
                    </button>
                    <button class="post-action-btn share-btn" aria-label="Share">
                        <span class="icon-svg">
                            <svg aria-label="Share Post" fill="none" height="24" viewBox="0 0 24 24" width="24"><path d="M22 3L2 12l7.5 2.5L12 22l2.5-7.5L22 3z" stroke="#262626" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                        </span>
                    </button>
                </div>
                <div class="post-comments" style="display:none;"></div>
            `;
      // Media
      const mediaDiv = postDiv.querySelector('.post-media');
      post.files.forEach(file => {
        if (file.type.startsWith('image/')) {
          const img = document.createElement('img');
          img.src = file.url;
          img.alt = file.name;
          mediaDiv.appendChild(img);
        } else if (file.type.startsWith('video/')) {
          const vid = document.createElement('video');
          vid.src = file.url;
          vid.controls = true;
          mediaDiv.appendChild(vid);
        } else if (file.type.startsWith('audio/')) {
          const aud = document.createElement('audio');
          aud.src = file.url;
          aud.controls = true;
          mediaDiv.appendChild(aud);
        }
      });
      // Like
      const likeBtn = postDiv.querySelector('.like-btn');
      likeBtn.onclick = () => {
        const posts = getStoredPosts();
        const realIdx = posts.length - 1 - idx;
        const likes = posts[realIdx].likes;
        const i = likes.indexOf(DEMO_USER);
        if (i === -1) likes.push(DEMO_USER); else likes.splice(i, 1);
        savePosts(posts);
        renderPosts();
      };
      // Comment
      const commentBtn = postDiv.querySelector('.comment-btn');
      const commentsDiv = postDiv.querySelector('.post-comments');
      commentBtn.onclick = () => {
        commentsDiv.style.display = commentsDiv.style.display === 'none' ? 'block' : 'none';
      };
      // Share
      const shareBtn = postDiv.querySelector('.share-btn');
      shareBtn.onclick = () => {
        const url = `${location.origin}${location.pathname}?post=${post.id}`;
        navigator.clipboard.writeText(url);
        shareBtn.textContent = '✅ Copied!';
        setTimeout(() => { shareBtn.textContent = '🔗 Share'; }, 1200);
      };
      // Delete post
      const deleteBtn = postDiv.querySelector('.delete-post-btn');
      if (deleteBtn) {
        deleteBtn.onclick = () => {
          if (confirm('Delete this post?')) {
            const posts = getStoredPosts();
            const realIdx = posts.length - 1 - idx;
            posts.splice(realIdx, 1);
            savePosts(posts);
            renderPosts();
          }
        };
      }
      // Comments
      renderComments(post, commentsDiv, idx);
      postsSection.appendChild(postDiv);
    });
  }

  function renderComments(post, commentsDiv, postIdx) {
    commentsDiv.innerHTML = '';
    post.comments.forEach((c, cidx) => {
      const commentDiv = document.createElement('div');
      commentDiv.className = 'comment';
      commentDiv.innerHTML = `<span class="comment-user">${c.user}</span><span class="comment-text">${c.text.replace(/</g, '&lt;')}</span>${c.user === DEMO_USER ? '<button class="delete-comment-btn">Delete</button>' : ''}`;
      if (c.user === DEMO_USER) {
        commentDiv.querySelector('.delete-comment-btn').onclick = () => {
          const posts = getStoredPosts();
          const realIdx = posts.length - 1 - postIdx;
          posts[realIdx].comments.splice(cidx, 1);
          savePosts(posts);
          renderPosts();
        };
      }
      commentsDiv.appendChild(commentDiv);
    });
    // Add comment box
    const addDiv = document.createElement('div');
    addDiv.className = 'add-comment';
    addDiv.innerHTML = `<input type="text" placeholder="Add a comment..."><button>Add</button>`;
    addDiv.querySelector('button').onclick = () => {
      const input = addDiv.querySelector('input');
      const text = input.value.trim();
      if (text) {
        const posts = getStoredPosts();
        const realIdx = posts.length - 1 - postIdx;
        posts[realIdx].comments.push({ user: DEMO_USER, text });
        savePosts(posts);
        renderPosts();
      }
    };
    commentsDiv.appendChild(addDiv);
  }

  if (createPostBtn) {
    createPostBtn.onclick = async function () {
      if (!selectedFiles.length && !postCaption.value.trim()) {
        alert('Please select a file or write a caption.');
        return;
      }
      // Read files as data URLs
      const filesData = await Promise.all(selectedFiles.map(f => new Promise(res => {
        const reader = new FileReader();
        reader.onload = e => res({ name: f.name, type: f.type, url: e.target.result });
        reader.readAsDataURL(f);
      })));
      const posts = getStoredPosts();
      posts.push({
        id: 'p' + Date.now(),
        username: DEMO_USER,
        date: new Date().toISOString(),
        caption: postCaption.value,
        files: filesData,
        likes: [],
        comments: []
      });
      savePosts(posts);
      hideModal();
      renderPosts();
    };
  }

  // Hide modal on outside click
  if (createPostModal) {
    createPostModal.addEventListener('click', function (e) {
      if (e.target === createPostModal) hideModal();
    });
  }

  // On load, render posts
  renderPosts();

  // --- Stories Feature (WhatsApp/Instagram style) ---
  const storiesKey = 'stories_data';
  const storyUpload = document.getElementById('story-upload');
  const yourStory = document.getElementById('your-story');
  const storiesList = document.getElementById('stories-list');
  const storyViewer = document.getElementById('story-viewer');
  const storyViewerContent = document.getElementById('story-viewer-content');
  const storyMedia = document.getElementById('story-media');
  const closeStoryViewer = document.getElementById('close-story-viewer');

  // Helper: Get stories from localStorage
  function getStories() {
    let stories = [];
    try { stories = JSON.parse(localStorage.getItem(storiesKey)) || []; } catch { }
    // Remove expired stories (older than 24h)
    const now = Date.now();
    stories = stories.filter(s => now - s.timestamp < 24 * 60 * 60 * 1000);
    localStorage.setItem(storiesKey, JSON.stringify(stories));
    return stories;
  }
  // Helper: Save stories
  function saveStories(stories) {
    localStorage.setItem(storiesKey, JSON.stringify(stories));
  }
  // Render story circles
  function renderStories() {
    const stories = getStories();
    storiesList.innerHTML = '';
    stories.forEach((story, idx) => {
      const circle = document.createElement('div');
      circle.className = 'story-circle';
      if (story.type.startsWith('image/')) {
        const img = document.createElement('img');
        img.src = story.url;
        circle.appendChild(img);
      } else if (story.type.startsWith('video/')) {
        const vid = document.createElement('video');
        vid.src = story.url;
        vid.muted = true;
        vid.playsInline = true;
        vid.preload = 'metadata';
        circle.appendChild(vid);
      }
      circle.title = 'View story';
      circle.onclick = () => showStoryViewer(story);
      storiesList.appendChild(circle);
    });
  }
  // Show story in viewer
  function showStoryViewer(story) {
    storyViewer.style.display = 'flex';
    storyMedia.innerHTML = '';
    if (story.type.startsWith('image/')) {
      const img = document.createElement('img');
      img.src = story.url;
      storyMedia.appendChild(img);
    } else if (story.type.startsWith('video/')) {
      const vid = document.createElement('video');
      vid.src = story.url;
      vid.controls = true;
      vid.autoplay = true;
      vid.style.background = '#000';
      storyMedia.appendChild(vid);
    }
  }
  if (closeStoryViewer) closeStoryViewer.onclick = () => { storyViewer.style.display = 'none'; };
  // Hide viewer on overlay click
  if (storyViewer) storyViewer.addEventListener('click', e => { if (e.target === storyViewer) storyViewer.style.display = 'none'; });
  // Upload handler
  if (yourStory) {
    yourStory.onclick = () => storyUpload.click();
  }
  if (storyUpload) {
    storyUpload.onchange = function () {
      const file = storyUpload.files[0];
      if (!file) return;
      if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
        alert('Only image or video files allowed.');
        return;
      }
      if (file.type.startsWith('video/')) {
        // Check video duration (must be ≤ 60s)
        const url = URL.createObjectURL(file);
        const vid = document.createElement('video');
        vid.preload = 'metadata';
        vid.src = url;
        vid.onloadedmetadata = function () {
          URL.revokeObjectURL(url);
          if (vid.duration > 60) {
            alert('Video must be 1 minute or less.');
            return;
          }
          saveStoryFile(file);
        };
      } else {
        saveStoryFile(file);
      }
    };
  }
  function saveStoryFile(file) {
    const reader = new FileReader();
    reader.onload = function (e) {
      const stories = getStories();
      stories.push({
        url: e.target.result,
        type: file.type,
        timestamp: Date.now()
      });
      saveStories(stories);
      renderStories();
    };
    reader.readAsDataURL(file);
  }
  // On load, render stories and clean up expired
  renderStories();

  // --- Enhanced Gmail-style User Avatar and Dropdown ---
  const userAvatar = document.getElementById('user-avatar');
  const userDropdown = document.getElementById('user-dropdown');
  const manageAccount = document.getElementById('manage-account');
  const addAccount = document.getElementById('add-account');
  const signOut = document.getElementById('sign-out');

  // Enhanced user state with localStorage persistence
  let currentUser = JSON.parse(localStorage.getItem('currentUser')) || {
    name: 'Guest User',
    email: 'guest@example.com',
    avatar: null,
    isLoggedIn: false
  };

  let allUsers = JSON.parse(localStorage.getItem('allUsers')) || [
    {
      id: '1',
      name: 'John Doe',
      email: 'john@example.com',
      avatar: null,
      password: 'password123'
    },
    {
      id: '2',
      name: 'Jane Smith',
      email: 'jane@example.com',
      avatar: null,
      password: 'password123'
    }
  ];

  // Save users to localStorage
  function saveUsers() {
    localStorage.setItem('allUsers', JSON.stringify(allUsers));
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
  }

  // Update user info in UI
  function updateUserInfo() {
    const nameEl = document.querySelector('.dropdown-user-name');
    const emailEl = document.querySelector('.dropdown-user-email');
    const avatarImg = document.getElementById('avatar-img');
    const dropdownAvatarImg = document.getElementById('dropdown-avatar-img');
    const avatarFallback = document.getElementById('avatar-fallback');
    const dropdownAvatarFallback = document.getElementById('dropdown-avatar-fallback');

    if (nameEl) nameEl.textContent = currentUser.name;
    if (emailEl) emailEl.textContent = currentUser.email;

    if (currentUser.avatar) {
      if (avatarImg) avatarImg.src = currentUser.avatar;
      if (dropdownAvatarImg) dropdownAvatarImg.src = currentUser.avatar;
      if (avatarFallback) avatarFallback.style.display = 'none';
      if (dropdownAvatarFallback) dropdownAvatarFallback.style.display = 'none';
    } else {
      if (avatarFallback) avatarFallback.style.display = 'flex';
      if (dropdownAvatarFallback) dropdownAvatarFallback.style.display = 'flex';
      if (avatarFallback) avatarFallback.textContent = currentUser.name.charAt(0).toUpperCase();
      if (dropdownAvatarFallback) dropdownAvatarFallback.textContent = currentUser.name.charAt(0).toUpperCase();
    }
  }

  // Login function
  function loginUser(email, password) {
    const user = allUsers.find(u => u.email === email && u.password === password);
    if (user) {
      currentUser = { ...user, isLoggedIn: true };
      saveUsers();
      updateUserInfo();
      return true;
    }
    return false;
  }

  // Signup function
  function signupUser(name, email, password) {
    const existingUser = allUsers.find(u => u.email === email);
    if (existingUser) {
      return false; // User already exists
    }

    const newUser = {
      id: Date.now().toString(),
      name: name,
      email: email,
      avatar: null,
      password: password
    };

    allUsers.push(newUser);
    currentUser = { ...newUser, isLoggedIn: true };
    saveUsers();
    updateUserInfo();
    return true;
  }

  // Upload profile picture
  function uploadProfilePicture(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = function (e) {
        currentUser.avatar = e.target.result;
        saveUsers();
        updateUserInfo();
        resolve(true);
      };
      reader.readAsDataURL(file);
    });
  }

  // Show login modal
  function showLoginModal() {
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
        background: rgba(0,0,0,0.5); z-index: 6000; display: flex;
        align-items: center; justify-content: center;
      `;

    modal.innerHTML = `
        <div style="background: white; border-radius: 12px; padding: 32px; max-width: 400px; width: 90vw;">
          <h2 style="margin-bottom: 24px; text-align: center;">Sign In</h2>
          <form id="login-form">
            <div style="margin-bottom: 16px;">
              <label style="display: block; margin-bottom: 8px; font-weight: 600;">Email</label>
              <input type="email" id="login-email" required style="width: 100%; padding: 12px; border: 1px solid #ccc; border-radius: 8px;">
            </div>
            <div style="margin-bottom: 24px;">
              <label style="display: block; margin-bottom: 8px; font-weight: 600;">Password</label>
              <input type="password" id="login-password" required style="width: 100%; padding: 12px; border: 1px solid #ccc; border-radius: 8px;">
            </div>
            <button type="submit" style="width: 100%; padding: 12px; background: #1d9bf0; color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer;">Sign In</button>
          </form>
          <div style="margin-top: 16px; text-align: center;">
            <button id="show-signup" style="background: none; border: none; color: #1d9bf0; cursor: pointer;">Create new account</button>
          </div>
        </div>
      `;

    document.body.appendChild(modal);

    const form = modal.querySelector('#login-form');
    const showSignupBtn = modal.querySelector('#show-signup');

    form.onsubmit = function (e) {
      e.preventDefault();
      const email = document.getElementById('login-email').value;
      const password = document.getElementById('login-password').value;

      if (loginUser(email, password)) {
        modal.remove();
        hideDropdown();
      } else {
        alert('Invalid email or password. Try: john@example.com / password123');
      }
    };

    showSignupBtn.onclick = function () {
      modal.remove();
      showSignupModal();
    };

    modal.onclick = function (e) {
      if (e.target === modal) modal.remove();
    };
  }

  // Show signup modal
  function showSignupModal() {
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
        background: rgba(0,0,0,0.5); z-index: 6000; display: flex;
        align-items: center; justify-content: center;
      `;

    modal.innerHTML = `
        <div style="background: white; border-radius: 12px; padding: 32px; max-width: 400px; width: 90vw;">
          <h2 style="margin-bottom: 24px; text-align: center;">Create Account</h2>
          <form id="signup-form">
            <div style="margin-bottom: 16px;">
              <label style="display: block; margin-bottom: 8px; font-weight: 600;">Name</label>
              <input type="text" id="signup-name" required style="width: 100%; padding: 12px; border: 1px solid #ccc; border-radius: 8px;">
            </div>
            <div style="margin-bottom: 16px;">
              <label style="display: block; margin-bottom: 8px; font-weight: 600;">Email</label>
              <input type="email" id="signup-email" required style="width: 100%; padding: 12px; border: 1px solid #ccc; border-radius: 8px;">
            </div>
            <div style="margin-bottom: 24px;">
              <label style="display: block; margin-bottom: 8px; font-weight: 600;">Password</label>
              <input type="password" id="signup-password" required style="width: 100%; padding: 12px; border: 1px solid #ccc; border-radius: 8px;">
            </div>
            <button type="submit" style="width: 100%; padding: 12px; background: #1d9bf0; color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer;">Create Account</button>
          </form>
          <div style="margin-top: 16px; text-align: center;">
            <button id="show-login" style="background: none; border: none; color: #1d9bf0; cursor: pointer;">Already have an account? Sign in</button>
          </div>
        </div>
      `;

    document.body.appendChild(modal);

    const form = modal.querySelector('#signup-form');
    const showLoginBtn = modal.querySelector('#show-login');

    form.onsubmit = function (e) {
      e.preventDefault();
      const name = document.getElementById('signup-name').value;
      const email = document.getElementById('signup-email').value;
      const password = document.getElementById('signup-password').value;

      if (signupUser(name, email, password)) {
        modal.remove();
        hideDropdown();
      } else {
        alert('Email already exists. Please use a different email.');
      }
    };

    showLoginBtn.onclick = function () {
      modal.remove();
      showLoginModal();
    };

    modal.onclick = function (e) {
      if (e.target === modal) modal.remove();
    };
  }

  // Show account switcher
  function showAccountSwitcher() {
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
        background: rgba(0,0,0,0.5); z-index: 6000; display: flex;
        align-items: center; justify-content: center;
      `;

    modal.innerHTML = `
        <div style="background: white; border-radius: 12px; padding: 32px; max-width: 400px; width: 90vw;">
          <h2 style="margin-bottom: 24px; text-align: center;">Switch Account</h2>
          <div id="accounts-list" style="max-height: 300px; overflow-y: auto;">
            ${allUsers.map(user => `
              <div class="account-option" data-user-id="${user.id}" style="display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: 8px; cursor: pointer; margin-bottom: 8px; border: 1px solid #eee;">
                <div style="width: 40px; height: 40px; border-radius: 50%; background: #1e90ff; color: white; display: flex; align-items: center; justify-content: center; font-weight: bold;">
                  ${user.avatar ? `<img src="${user.avatar}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">` : user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div style="font-weight: 600;">${user.name}</div>
                  <div style="font-size: 0.9rem; color: #666;">${user.email}</div>
                </div>
              </div>
            `).join('')}
          </div>
          <button id="add-new-account" style="width: 100%; padding: 12px; background: #f8f9fa; color: #1d9bf0; border: 1px solid #1d9bf0; border-radius: 8px; font-weight: 600; cursor: pointer; margin-top: 16px;">Add another account</button>
        </div>
      `;

    document.body.appendChild(modal);

    // Handle account selection
    modal.querySelectorAll('.account-option').forEach(option => {
      option.onclick = function () {
        const userId = this.dataset.userId;
        const user = allUsers.find(u => u.id === userId);
        if (user) {
          currentUser = { ...user, isLoggedIn: true };
          saveUsers();
          updateUserInfo();
          modal.remove();
          hideDropdown();
        }
      };
    });

    // Handle add new account
    modal.querySelector('#add-new-account').onclick = function () {
      modal.remove();
      showSignupModal();
    };

    modal.onclick = function (e) {
      if (e.target === modal) modal.remove();
    };
  }

  // Enhanced dropdown option handlers
  if (manageAccount) {
    manageAccount.addEventListener('click', function () {
      hideDropdown();
      if (typeof showSection === 'function') showSection('settings');
    });
  }

  if (addAccount) {
    addAccount.addEventListener('click', function () {
      hideDropdown();
      showAccountSwitcher();
    });
  }

  if (signOut) {
    signOut.addEventListener('click', function () {
      hideDropdown();
      currentUser = { name: 'Guest User', email: 'guest@example.com', avatar: null, isLoggedIn: false };
      saveUsers();
      updateUserInfo();
      if (typeof showSection === 'function') showSection('logout');
    });
  }

  // Initialize user info and check login status
  updateUserInfo();

  // If not logged in, show login modal when clicking avatar
  if (!currentUser.isLoggedIn) {
    if (userAvatar) {
      userAvatar.onclick = function (e) {
        e.stopPropagation();
        showLoginModal();
      };
    }
  } else {
    // Normal dropdown behavior for logged-in users
    if (userAvatar) {
      userAvatar.onclick = function (e) {
        e.stopPropagation();
        toggleDropdown();
      };
    }
  }

  // --- Tech News Aggregator ---
  const selectedCategories = document.getElementById('selected-categories');
  const categoryDropdown = document.getElementById('category-dropdown');
  const timelineFilter = document.getElementById('timeline-filter');
  const contentFilter = document.getElementById('content-filter');
  const fetchContentBtn = document.getElementById('fetch-content-btn');
  const loadingState = document.getElementById('loading-state');
  const contentContainer = document.getElementById('content-container');
  const noContent = document.getElementById('no-content');

  // API Keys (replace with your actual keys)
  // IMPORTANT: Do not commit real keys. Use environment variables or a .env file.
  const OPENAI_API_KEY = "REDACTED_OPENAI_API_KEY";
  const NEWS_API_KEY = "demo";
  const GITHUB_TOKEN = "demo";

  // Content cache
  let cachedContent = new Map();
  let selectedTechCategories = [];

  // Category labels mapping
  const categoryLabels = {
    'ai': 'AI',
    'blockchain': 'Blockchain',
    'cloud': 'Cloud',
    'cybersecurity': 'Cybersecurity',
    'iot': 'IoT',
    'machine-learning': 'ML',
    'web3': 'Web3',
    'quantum': 'Quantum',
    'robotics': 'Robotics',
    'fintech': 'FinTech'
  };

  // Toggle dropdown
  function toggleCategoryDropdown() {
    const isVisible = categoryDropdown.style.display === 'block';
    categoryDropdown.style.display = isVisible ? 'none' : 'block';
    selectedCategories.classList.toggle('focused', !isVisible);
  }

  // Update selected categories display
  function updateSelectedCategoriesDisplay() {
    selectedCategories.innerHTML = '';

    if (selectedTechCategories.length === 0) {
      selectedCategories.innerHTML = '<span class="placeholder">Select categories...</span>';
      return;
    }

    selectedTechCategories.forEach(category => {
      const tag = document.createElement('span');
      tag.className = 'category-tag';
      tag.innerHTML = `
          ${categoryLabels[category] || category}
          <button class="remove-btn" onclick="removeCategory('${category}')">&times;</button>
        `;
      selectedCategories.appendChild(tag);
    });
  }

  // Add category
  function addCategory(category) {
    if (!selectedTechCategories.includes(category)) {
      selectedTechCategories.push(category);
      updateSelectedCategoriesDisplay();
    }
  }

  // Remove category
  function removeCategory(category) {
    selectedTechCategories = selectedTechCategories.filter(c => c !== category);
    updateSelectedCategoriesDisplay();

    // Uncheck the checkbox
    const checkbox = document.getElementById(`${category}-checkbox`);
    if (checkbox) checkbox.checked = false;
  }

  // Handle checkbox changes
  function handleCategoryCheckbox(category, checked) {
    if (checked) {
      addCategory(category);
    } else {
      removeCategory(category);
    }
  }

  // Show/hide loading state
  function setLoading(loading) {
    if (loading) {
      loadingState.style.display = 'block';
      contentContainer.style.display = 'none';
      noContent.style.display = 'none';
    } else {
      loadingState.style.display = 'none';
      contentContainer.style.display = 'grid';
    }
  }

  // State for Infinite Scroll
  // Fetch more logic (old manual button logic, deprecated by infinite scroll)
  // const loadMoreBtn = document.getElementById('load-more-btn');
  // if (loadMoreBtn) {
  //   loadMoreBtn.addEventListener('click', () => {
  //     currentPage++;
  //     // fetch logic...
  //   });
  // }
  let isLoadingContent = false;
  let isScrollEnabled = true;

  // Fetch AI Generated Content
  async function fetchAIContent(categories, timeline, type, page = 1) {
    if (isLoadingContent) return;
    setLoading(true);
    isLoadingContent = true;

    try {
      let apiKey = localStorage.getItem('openai_api_key') || OPENAI_API_KEY;
      if (!apiKey || apiKey === 'demo') {
        alert("No API Key found. Please use the chatbot to set your key first.");
        setLoading(false);
        isLoadingContent = false;
        return;
      }

      const categoryList = categories.length > 0 ? categories.join(', ') : 'General Technology';
      const prompt = `Generate a JSON array of 4 distinct ${type === 'all' ? 'technology news, videos, or courses' : type} items about ${categoryList} from the ${timeline}. 
        Page ${page} of results.
        Ensure diversity.
        Schema: 
        [
            { 
                "title": "string", 
                "source": "string (e.g. TechCrunch, YouTube Channel Name)", 
                "date": "ISO string", 
                "url": "string (valid looking url)", 
                "description": "string (2 sentences)", 
                "type": "string (news, youtube, linkedin-news, linkedin-course, research, books)", 
                "category": "string (one of the requested categories)",
                "videoId": "string (optional, for youtube only)",
                "thumbnail": "string (optional image url)",
                "views": number (optional),
                "likes": number (optional)
            }
        ]
        Return ONLY valid JSON. No markdown formatting.`;

      let endpoint = "https://api.openai.com/v1/chat/completions";
      let modelString = "gpt-3.5-turbo";

      // Check model preference
      const savedModel = localStorage.getItem('chat_model_preference');
      if (savedModel === 'deepseek') {
        endpoint = "https://api.deepseek.com/chat/completions";
        modelString = "deepseek-chat";
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: modelString,
          messages: [{ role: "user", content: prompt }],
          temperature: 0.7
        })
      });

      if (!response.ok) throw new Error("AI API Failed");

      const data = await response.json();
      const contentStr = data.choices[0].message.content;
      // Clean markdown if present
      const jsonStr = contentStr.replace(/```json/g, '').replace(/```/g, '').trim();
      const items = JSON.parse(jsonStr);

      renderContent(items, page === 1);
      currentPage++;

    } catch (error) {
      console.error("Content Fetch Error:", error);
      if (page === 1) {
        noContent.style.display = 'block';
        noContent.querySelector('p').textContent = `Failed to fetch content: ${error.message}`;
      }
    } finally {
      setLoading(false);
      isLoadingContent = false;
    }
  }

  function renderContent(items, isReset) {
    if (isReset) {
      contentContainer.innerHTML = '';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    if (items.length === 0 && isReset) {
      noContent.style.display = 'block';
      return;
    }
    noContent.style.display = 'none';

    items.forEach(item => {
      const card = createContentCard(item);
      contentContainer.appendChild(card);
    });
  }

  // Infinite Scroll Handler
  window.addEventListener('scroll', () => {
    if (!isScrollEnabled) return;
    if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight - 500) {
      if (!isLoadingContent && selectedTechCategories.length > 0) {
        const timeline = timelineFilter.value;
        const type = contentFilter.value;
        fetchAIContent(selectedTechCategories, timeline, type, currentPage);
      }
    }
  });

  // Reset function for global access
  function resetInfiniteScroll() {
    currentPage = 1;
    isScrollEnabled = true;
  }


  // Fetch GitHub trending projects
  async function fetchGitHubProjects(categories) {
    try {
      let allProjects = [];

      for (const category of categories) {
        // Simulate GitHub API call
        const mockProjects = [
          {
            title: `awesome-${category}-tools`,
            description: `A curated list of ${category} tools and resources`,
            stars: 1250,
            language: "Python",
            url: "https://github.com/example/awesome-tools",
            author: "tech-enthusiast",
            type: 'github',
            category: category
          },
          {
            title: `${category}-framework`,
            description: `Modern framework for ${category} development`,
            stars: 890,
            language: "JavaScript",
            url: "https://github.com/example/framework",
            author: "developer-team",
            type: 'github',
            category: category
          }
        ];
        allProjects.push(...mockProjects);
      }

      return allProjects;
    } catch (error) {
      console.error('Error fetching GitHub projects:', error);
      return [];
    }
  }

  // Fetch research papers (arXiv)
  async function fetchResearchPapers(categories) {
    try {
      let allPapers = [];

      for (const category of categories) {
        // Simulate arXiv API call
        const mockPapers = [
          {
            title: `Advances in ${category} Algorithms`,
            authors: ["Dr. Smith", "Dr. Johnson"],
            abstract: `This paper presents novel approaches to ${category} optimization.`,
            url: "https://arxiv.org/abs/example",
            date: new Date().toISOString(),
            type: 'research',
            category: category
          }
        ];
        allPapers.push(...mockPapers);
      }

      return allPapers;
    } catch (error) {
      console.error('Error fetching research papers:', error);
      return [];
    }
  }

  // Fetch books
  async function fetchBooks(categories) {
    try {
      let allBooks = [];

      for (const category of categories) {
        // Simulate Google Books API call
        const mockBooks = [
          {
            title: `The Complete Guide to ${category}`,
            author: "Expert Author",
            description: `Comprehensive guide covering all aspects of ${category} technology.`,
            url: "https://books.google.com/example",
            type: 'books',
            category: category
          }
        ];
        allBooks.push(...mockBooks);
      }

      return allBooks;
    } catch (error) {
      console.error('Error fetching books:', error);
      return [];
    }
  }

  // Fetch YouTube videos from official MNC channels
  async function fetchYouTubeVideos(categories) {
    try {
      let allVideos = [];

      // Official MNC channels with high followers
      const officialChannels = {
        'ai': ['Google AI', 'Microsoft AI', 'OpenAI', 'DeepMind'],
        'blockchain': ['Ethereum Foundation', 'Binance', 'Coinbase', 'ConsenSys'],
        'cloud': ['Google Cloud', 'Microsoft Azure', 'AWS', 'IBM Cloud'],
        'cybersecurity': ['Google Security', 'Microsoft Security', 'Cisco Security', 'Palo Alto Networks'],
        'iot': ['Google IoT', 'Microsoft IoT', 'Intel IoT', 'Samsung IoT'],
        'machine-learning': ['Google AI', 'Microsoft AI', 'IBM AI', 'NVIDIA'],
        'web3': ['Ethereum Foundation', 'Polygon', 'Solana', 'Polkadot'],
        'quantum': ['Google Quantum AI', 'IBM Quantum', 'Microsoft Quantum', 'Rigetti'],
        'robotics': ['Boston Dynamics', 'ABB Robotics', 'FANUC', 'KUKA'],
        'fintech': ['Stripe', 'Square', 'PayPal', 'Visa']
      };

      // Real YouTube video IDs for demo purposes
      const realVideos = {
        'ai': [
          {
            title: "Google AI: Latest Breakthroughs in Machine Learning",
            channel: "Google AI",
            videoId: "dQw4w9WgXcQ", // Rick Roll for demo
            views: 1250000,
            likes: 45000,
            shares: 8500,
            duration: "15:23",
            thumbnail: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=320&h=180&fit=crop&crop=center",
            description: "Discover the latest AI developments and innovations from Google AI. This video covers recent breakthroughs and their industry applications.",
            publishedAt: new Date(Date.now() - 86400000).toISOString()
          },
          {
            title: "Microsoft AI: Building the Future of Technology",
            channel: "Microsoft AI",
            videoId: "jNQXAC9IVRw", // Me at the zoo (first YouTube video)
            views: 890000,
            likes: 32000,
            shares: 6200,
            duration: "12:45",
            thumbnail: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=320&h=180&fit=crop&crop=center",
            description: "Explore the top AI trends and how they're shaping the future of technology.",
            publishedAt: new Date(Date.now() - 172800000).toISOString()
          }
        ],
        'blockchain': [
          {
            title: "Ethereum Foundation: The Future of Decentralized Finance",
            channel: "Ethereum Foundation",
            videoId: "dQw4w9WgXcQ",
            views: 980000,
            likes: 38000,
            shares: 7200,
            duration: "18:12",
            thumbnail: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=320&h=180&fit=crop&crop=center",
            description: "Learn about the latest developments in blockchain technology and DeFi applications.",
            publishedAt: new Date(Date.now() - 86400000).toISOString()
          }
        ],
        'cloud': [
          {
            title: "Google Cloud: Enterprise Solutions for 2024",
            channel: "Google Cloud",
            videoId: "jNQXAC9IVRw",
            views: 1100000,
            likes: 42000,
            shares: 8900,
            duration: "14:30",
            thumbnail: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=320&h=180&fit=crop&crop=center",
            description: "Explore Google Cloud's latest enterprise solutions and innovations.",
            publishedAt: new Date(Date.now() - 86400000).toISOString()
          }
        ],
        'cybersecurity': [
          {
            title: "Microsoft Security: Advanced Threat Protection",
            channel: "Microsoft Security",
            videoId: "dQw4w9WgXcQ",
            views: 750000,
            likes: 28000,
            shares: 5400,
            duration: "16:45",
            thumbnail: "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=320&h=180&fit=crop&crop=center",
            description: "Discover Microsoft's latest cybersecurity innovations and threat protection strategies.",
            publishedAt: new Date(Date.now() - 172800000).toISOString()
          }
        ],
        'iot': [
          {
            title: "Google IoT: Connected Devices Revolution",
            channel: "Google IoT",
            videoId: "jNQXAC9IVRw",
            views: 650000,
            likes: 24000,
            shares: 4800,
            duration: "11:20",
            thumbnail: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=320&h=180&fit=crop&crop=center",
            description: "Learn about the Internet of Things revolution and connected device innovations.",
            publishedAt: new Date(Date.now() - 86400000).toISOString()
          }
        ],
        'machine-learning': [
          {
            title: "NVIDIA AI: Deep Learning Breakthroughs",
            channel: "NVIDIA",
            videoId: "dQw4w9WgXcQ",
            views: 1350000,
            likes: 52000,
            shares: 10200,
            duration: "19:15",
            thumbnail: "https://images.unsplash.com/photo-1676299251588-73d8b9d7c6b5?w=320&h=180&fit=crop&crop=center",
            description: "Explore NVIDIA's latest deep learning innovations and AI breakthroughs.",
            publishedAt: new Date(Date.now() - 86400000).toISOString()
          }
        ],
        'web3': [
          {
            title: "Polygon: Scaling Ethereum for Mass Adoption",
            channel: "Polygon",
            videoId: "jNQXAC9IVRw",
            views: 820000,
            likes: 31000,
            shares: 6100,
            duration: "13:40",
            thumbnail: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=320&h=180&fit=crop&crop=center",
            description: "Learn about Polygon's scaling solutions and Web3 innovations.",
            publishedAt: new Date(Date.now() - 172800000).toISOString()
          }
        ],
        'quantum': [
          {
            title: "IBM Quantum: Quantum Computing Advances",
            channel: "IBM Quantum",
            videoId: "dQw4w9WgXcQ",
            views: 580000,
            likes: 22000,
            shares: 4200,
            duration: "17:30",
            thumbnail: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=320&h=180&fit=crop&crop=center",
            description: "Discover IBM's latest quantum computing breakthroughs and applications.",
            publishedAt: new Date(Date.now() - 86400000).toISOString()
          }
        ],
        'robotics': [
          {
            title: "Boston Dynamics: Next-Generation Robotics",
            channel: "Boston Dynamics",
            videoId: "jNQXAC9IVRw",
            views: 2100000,
            likes: 89000,
            shares: 15600,
            duration: "22:15",
            thumbnail: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=320&h=180&fit=crop&crop=center",
            description: "Explore Boston Dynamics' latest robotics innovations and applications.",
            publishedAt: new Date(Date.now() - 86400000).toISOString()
          }
        ],
        'fintech': [
          {
            title: "Stripe: The Future of Digital Payments",
            channel: "Stripe",
            videoId: "dQw4w9WgXcQ",
            views: 920000,
            likes: 35000,
            shares: 6800,
            duration: "14:50",
            thumbnail: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=320&h=180&fit=crop&crop=center",
            description: "Learn about Stripe's latest fintech innovations and payment solutions.",
            publishedAt: new Date(Date.now() - 172800000).toISOString()
          }
        ]
      };

      for (const category of categories) {
        const videos = realVideos[category] || [];
        allVideos.push(...videos.map(video => ({ ...video, type: 'youtube', category })));
      }

      return allVideos;
    } catch (error) {
      console.error('Error fetching YouTube videos:', error);
      return [];
    }
  }

  // Fetch LinkedIn professional news and courses
  async function fetchLinkedInContent(categories) {
    try {
      let allLinkedInContent = [];

      // Professional LinkedIn accounts and their content
      const professionalAccounts = {
        'ai': [
          {
            name: 'Andrew Ng',
            title: 'AI Pioneer & Coursera Co-founder',
            followers: '2.1M',
            profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop&crop=face',
            type: 'news',
            content: {
              title: 'The Future of AI in Enterprise: Key Trends for 2024',
              summary: 'AI adoption in enterprise is accelerating with focus on responsible AI, automation, and democratization of AI tools.',
              engagement: '15.2K reactions, 2.1K comments',
              date: new Date(Date.now() - 86400000).toISOString(),
              url: 'https://www.linkedin.com/posts/andrewyng_ai-artificialintelligence-enterprise-activity-7151234567890',
              category: 'ai'
            }
          },
          {
            name: 'Yann LeCun',
            title: 'Chief AI Scientist at Meta',
            followers: '1.8M',
            profileImage: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60&h=60&fit=crop&crop=face',
            type: 'news',
            content: {
              title: 'Self-Supervised Learning: The Next Frontier in AI',
              summary: 'Exploring how self-supervised learning is revolutionizing AI development and reducing dependency on labeled data.',
              engagement: '12.8K reactions, 1.9K comments',
              date: new Date(Date.now() - 172800000).toISOString(),
              url: 'https://www.linkedin.com/posts/yann-lecun-0b4b1b1b_ai-machinelearning-selfsupervised-activity-7151234567891',
              category: 'ai'
            }
          }
        ],
        'blockchain': [
          {
            name: 'Vitalik Buterin',
            title: 'Ethereum Co-founder',
            followers: '3.2M',
            profileImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=60&h=60&fit=crop&crop=face',
            type: 'news',
            content: {
              title: 'Ethereum 2.0: Scaling Solutions and Layer 2 Development',
              summary: 'Latest updates on Ethereum scaling solutions and the future of decentralized applications.',
              engagement: '18.5K reactions, 3.2K comments',
              date: new Date(Date.now() - 86400000).toISOString(),
              url: 'https://www.linkedin.com/posts/vitalik-buterin-0b4b1b1b_ethereum-blockchain-scaling-activity-7151234567892',
              category: 'blockchain'
            }
          }
        ],
        'cloud': [
          {
            name: 'Satya Nadella',
            title: 'CEO at Microsoft',
            followers: '4.5M',
            profileImage: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=60&h=60&fit=crop&crop=face',
            type: 'news',
            content: {
              title: 'Microsoft Cloud: Empowering Digital Transformation',
              summary: 'How Microsoft Cloud is enabling organizations to accelerate their digital transformation journey.',
              engagement: '25.3K reactions, 4.1K comments',
              date: new Date(Date.now() - 86400000).toISOString(),
              url: 'https://www.linkedin.com/posts/satya-nadella-0b4b1b1b_microsoft-cloud-digitaltransformation-activity-7151234567893',
              category: 'cloud'
            }
          }
        ],
        'cybersecurity': [
          {
            name: 'Kevin Mitnick',
            title: 'Cybersecurity Expert & Author',
            followers: '1.2M',
            profileImage: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=60&h=60&fit=crop&crop=face',
            type: 'news',
            content: {
              title: 'Zero Trust Security: Beyond the Hype',
              summary: 'Implementing zero trust security frameworks in modern enterprise environments.',
              engagement: '8.9K reactions, 1.5K comments',
              date: new Date(Date.now() - 172800000).toISOString(),
              url: 'https://www.linkedin.com/posts/kevin-mitnick-0b4b1b1b_cybersecurity-zerotrust-security-activity-7151234567894',
              category: 'cybersecurity'
            }
          }
        ],
        'iot': [
          {
            name: 'IoT World',
            title: 'IoT Industry Leader',
            followers: '950K',
            profileImage: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&h=60&fit=crop&crop=face',
            type: 'news',
            content: {
              title: 'Industrial IoT: Transforming Manufacturing',
              summary: 'How IIoT is revolutionizing manufacturing processes and predictive maintenance.',
              engagement: '6.7K reactions, 1.2K comments',
              date: new Date(Date.now() - 86400000).toISOString(),
              url: 'https://www.linkedin.com/posts/iot-world-0b4b1b1b_iot-industrialiot-manufacturing-activity-7151234567895',
              category: 'iot'
            }
          }
        ],
        'machine-learning': [
          {
            name: 'Geoffrey Hinton',
            title: 'AI Researcher & Professor',
            followers: '1.5M',
            profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop&crop=face',
            type: 'news',
            content: {
              title: 'Deep Learning Breakthroughs: What\'s Next?',
              summary: 'Exploring recent breakthroughs in deep learning and their implications for future AI development.',
              engagement: '14.2K reactions, 2.8K comments',
              date: new Date(Date.now() - 86400000).toISOString(),
              url: 'https://www.linkedin.com/posts/geoffrey-hinton-0b4b1b1b_deeplearning-ai-machinelearning-activity-7151234567896',
              category: 'machine-learning'
            }
          }
        ],
        'web3': [
          {
            name: 'Chris Dixon',
            title: 'General Partner at a16z',
            followers: '2.8M',
            profileImage: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60&h=60&fit=crop&crop=face',
            type: 'news',
            content: {
              title: 'Web3: The Internet\'s Next Evolution',
              summary: 'How Web3 is reshaping the internet and creating new opportunities for developers and entrepreneurs.',
              engagement: '20.1K reactions, 3.5K comments',
              date: new Date(Date.now() - 172800000).toISOString(),
              url: 'https://www.linkedin.com/posts/chris-dixon-0b4b1b1b_web3-blockchain-cryptocurrency-activity-7151234567897',
              category: 'web3'
            }
          }
        ],
        'quantum': [
          {
            name: 'IBM Quantum',
            title: 'Quantum Computing Research',
            followers: '750K',
            profileImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=60&h=60&fit=crop&crop=face',
            type: 'news',
            content: {
              title: 'Quantum Advantage: Real-World Applications',
              summary: 'Exploring practical applications of quantum computing in cryptography, optimization, and simulation.',
              engagement: '5.2K reactions, 980 comments',
              date: new Date(Date.now() - 86400000).toISOString(),
              url: 'https://www.linkedin.com/posts/ibm-quantum-0b4b1b1b_quantumcomputing-quantumadvantage-cryptography-activity-7151234567898',
              category: 'quantum'
            }
          }
        ],
        'robotics': [
          {
            name: 'Marc Raibert',
            title: 'Founder of Boston Dynamics',
            followers: '1.1M',
            profileImage: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=60&h=60&fit=crop&crop=face',
            type: 'news',
            content: {
              title: 'The Future of Robotics: Beyond Automation',
              summary: 'How robotics is evolving beyond industrial automation to service robots and autonomous systems.',
              engagement: '9.8K reactions, 1.7K comments',
              date: new Date(Date.now() - 172800000).toISOString(),
              url: 'https://www.linkedin.com/posts/marc-raibert-0b4b1b1b_robotics-automation-bostondynamics-activity-7151234567899',
              category: 'robotics'
            }
          }
        ],
        'fintech': [
          {
            name: 'Patrick Collison',
            title: 'CEO of Stripe',
            followers: '2.3M',
            profileImage: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=60&h=60&fit=crop&crop=face',
            type: 'news',
            content: {
              title: 'The Future of Digital Payments',
              summary: 'How digital payments are transforming commerce and enabling new business models.',
              engagement: '16.4K reactions, 2.9K comments',
              date: new Date(Date.now() - 86400000).toISOString(),
              url: 'https://www.linkedin.com/posts/patrick-collison-0b4b1b1b_fintech-digitalpayments-stripe-activity-7151234567900',
              category: 'fintech'
            }
          }
        ]
      };

      // LinkedIn Learning free courses
      const linkedInCourses = {
        'ai': [
          {
            title: 'AI for Everyone',
            instructor: 'Andrew Ng',
            duration: '4 hours',
            level: 'Beginner',
            description: 'Learn the fundamentals of AI, machine learning, and deep learning. Understand how AI is transforming industries.',
            topics: ['AI Fundamentals', 'Machine Learning Basics', 'Neural Networks', 'AI Ethics'],
            enrollment: '125K+ enrolled',
            rating: '4.8/5',
            courseUrl: 'https://www.linkedin.com/learning/ai-for-everyone',
            applicationUrl: 'https://www.linkedin.com/learning/apply/ai-for-everyone',
            category: 'ai',
            type: 'course',
            courseImage: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=320&h=180&fit=crop&crop=center'
          },
          {
            title: 'Deep Learning with Python',
            instructor: 'François Chollet',
            duration: '6 hours',
            level: 'Intermediate',
            description: 'Master deep learning with Python and Keras. Build neural networks for image recognition and natural language processing.',
            topics: ['Deep Learning', 'Python', 'Keras', 'Neural Networks', 'Computer Vision'],
            enrollment: '89K+ enrolled',
            rating: '4.7/5',
            courseUrl: 'https://www.linkedin.com/learning/deep-learning-python',
            applicationUrl: 'https://www.linkedin.com/learning/apply/deep-learning-python',
            category: 'ai',
            type: 'course',
            courseImage: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=320&h=180&fit=crop&crop=center'
          }
        ],
        'blockchain': [
          {
            title: 'Blockchain Fundamentals',
            instructor: 'Don Tapscott',
            duration: '3 hours',
            level: 'Beginner',
            description: 'Understand blockchain technology, cryptocurrencies, and decentralized applications. Learn about the future of digital trust.',
            topics: ['Blockchain Basics', 'Cryptocurrencies', 'Smart Contracts', 'DeFi'],
            enrollment: '67K+ enrolled',
            rating: '4.6/5',
            courseUrl: 'https://www.linkedin.com/learning/blockchain-fundamentals',
            applicationUrl: 'https://www.linkedin.com/learning/apply/blockchain-fundamentals',
            category: 'blockchain',
            type: 'course',
            courseImage: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=320&h=180&fit=crop&crop=center'
          }
        ],
        'cloud': [
          {
            title: 'AWS Cloud Practitioner',
            instructor: 'AWS Training',
            duration: '8 hours',
            level: 'Beginner',
            description: 'Prepare for AWS Cloud Practitioner certification. Learn cloud computing fundamentals and AWS services.',
            topics: ['Cloud Computing', 'AWS Services', 'Security', 'Architecture'],
            enrollment: '145K+ enrolled',
            rating: '4.9/5',
            courseUrl: 'https://www.linkedin.com/learning/aws-cloud-practitioner',
            applicationUrl: 'https://www.linkedin.com/learning/apply/aws-cloud-practitioner',
            category: 'cloud',
            type: 'course',
            courseImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=320&h=180&fit=crop&crop=center'
          }
        ],
        'cybersecurity': [
          {
            title: 'Cybersecurity Fundamentals',
            instructor: 'Lisa Bock',
            duration: '5 hours',
            level: 'Beginner',
            description: 'Learn cybersecurity basics, threat detection, and security best practices for protecting digital assets.',
            topics: ['Security Fundamentals', 'Threat Detection', 'Network Security', 'Incident Response'],
            enrollment: '98K+ enrolled',
            rating: '4.7/5',
            courseUrl: 'https://www.linkedin.com/learning/cybersecurity-fundamentals',
            applicationUrl: 'https://www.linkedin.com/learning/apply/cybersecurity-fundamentals',
            category: 'cybersecurity',
            type: 'course',
            courseImage: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=320&h=180&fit=crop&crop=center'
          }
        ],
        'iot': [
          {
            title: 'IoT Development',
            instructor: 'IoT Academy',
            duration: '6 hours',
            level: 'Intermediate',
            description: 'Build IoT applications and understand connected device ecosystems. Learn about sensors, connectivity, and data analysis.',
            topics: ['IoT Architecture', 'Sensors', 'Connectivity', 'Data Analytics'],
            enrollment: '52K+ enrolled',
            rating: '4.5/5',
            courseUrl: 'https://www.linkedin.com/learning/iot-development',
            applicationUrl: 'https://www.linkedin.com/learning/apply/iot-development',
            category: 'iot',
            type: 'course',
            courseImage: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=320&h=180&fit=crop&crop=center'
          }
        ],
        'machine-learning': [
          {
            title: 'Machine Learning with Python',
            instructor: 'Krish Naik',
            duration: '7 hours',
            level: 'Intermediate',
            description: 'Master machine learning algorithms and implement them using Python. From basics to advanced techniques.',
            topics: ['ML Algorithms', 'Python', 'Scikit-learn', 'Model Evaluation'],
            enrollment: '112K+ enrolled',
            rating: '4.8/5',
            courseUrl: 'https://www.linkedin.com/learning/machine-learning-python',
            applicationUrl: 'https://www.linkedin.com/learning/apply/machine-learning-python',
            category: 'machine-learning',
            type: 'course',
            courseImage: 'https://images.unsplash.com/photo-1676299251588-73d8b9d7c6b5?w=320&h=180&fit=crop&crop=center'
          }
        ],
        'web3': [
          {
            title: 'Web3 Development',
            instructor: 'Web3 University',
            duration: '8 hours',
            level: 'Intermediate',
            description: 'Learn to build decentralized applications (dApps) and smart contracts. Master Web3 development tools.',
            topics: ['Smart Contracts', 'Solidity', 'dApps', 'DeFi Protocols'],
            enrollment: '78K+ enrolled',
            rating: '4.6/5',
            courseUrl: 'https://www.linkedin.com/learning/web3-development',
            applicationUrl: 'https://www.linkedin.com/learning/apply/web3-development',
            category: 'web3',
            type: 'course',
            courseImage: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=320&h=180&fit=crop&crop=center'
          }
        ],
        'quantum': [
          {
            title: 'Quantum Computing Basics',
            instructor: 'IBM Quantum',
            duration: '4 hours',
            level: 'Beginner',
            description: 'Introduction to quantum computing principles, qubits, and quantum algorithms. No prior quantum physics required.',
            topics: ['Quantum Bits', 'Quantum Gates', 'Quantum Algorithms', 'Qiskit'],
            enrollment: '34K+ enrolled',
            rating: '4.4/5',
            courseUrl: 'https://www.linkedin.com/learning/quantum-computing-basics',
            applicationUrl: 'https://www.linkedin.com/learning/apply/quantum-computing-basics',
            category: 'quantum',
            type: 'course',
            courseImage: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=320&h=180&fit=crop&crop=center'
          }
        ],
        'robotics': [
          {
            title: 'Robotics Engineering',
            instructor: 'MIT OpenCourseWare',
            duration: '10 hours',
            level: 'Advanced',
            description: 'Comprehensive robotics course covering mechanics, electronics, and programming for autonomous systems.',
            topics: ['Robotics Mechanics', 'Control Systems', 'Computer Vision', 'Autonomous Navigation'],
            enrollment: '45K+ enrolled',
            rating: '4.7/5',
            courseUrl: 'https://www.linkedin.com/learning/robotics-engineering',
            applicationUrl: 'https://www.linkedin.com/learning/apply/robotics-engineering',
            category: 'robotics',
            type: 'course',
            courseImage: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=320&h=180&fit=crop&crop=center'
          }
        ],
        'fintech': [
          {
            title: 'FinTech Innovation',
            instructor: 'FinTech Institute',
            duration: '5 hours',
            level: 'Intermediate',
            description: 'Explore financial technology innovations, digital payments, and the future of banking and finance.',
            topics: ['Digital Payments', 'Blockchain in Finance', 'RegTech', 'InsurTech'],
            enrollment: '89K+ enrolled',
            rating: '4.6/5',
            courseUrl: 'https://www.linkedin.com/learning/fintech-innovation',
            applicationUrl: 'https://www.linkedin.com/learning/apply/fintech-innovation',
            category: 'fintech',
            type: 'course',
            courseImage: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=320&h=180&fit=crop&crop=center'
          }
        ]
      };

      for (const category of categories) {
        // Add professional LinkedIn news
        const news = professionalAccounts[category] || [];
        allLinkedInContent.push(...news.map(item => ({ ...item, type: 'linkedin-news' })));

        // Add LinkedIn Learning courses
        const courses = linkedInCourses[category] || [];
        allLinkedInContent.push(...courses.map(course => ({ ...course, type: 'linkedin-course' })));
      }

      return allLinkedInContent;
    } catch (error) {
      console.error('Error fetching LinkedIn content:', error);
      return [];
    }
  }

  // Summarize content using OpenAI
  async function summarizeContent(content, type) {
    try {
      const prompt = `Summarize this ${type} content in 2-3 sentences and provide 3 key highlights for industry use cases: ${content}`;

      let apiKey = localStorage.getItem('openai_api_key') || OPENAI_API_KEY;
      if (!apiKey || apiKey === 'demo') {
        return "Please set your API Key in the chat window to enable AI features.";
      }

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 200
        })
      });

      if (!response.ok) {
        throw new Error('OpenAI API error');
      }

      const data = await response.json();
      return data.choices[0].message.content;
    } catch (error) {
      console.error('Error summarizing content:', error);
      // Fallback summary
      return `Summary of ${type} content with key insights and industry applications.`;
    }
  }

  // Generate industry highlights
  function generateHighlights(category, type) {
    const highlights = {
      ai: ["Automation of repetitive tasks", "Enhanced decision-making capabilities", "Improved customer experience"],
      blockchain: ["Secure transaction processing", "Decentralized applications", "Smart contract automation"],
      cloud: ["Scalable infrastructure", "Cost optimization", "Global accessibility"],
      cybersecurity: ["Threat detection", "Data protection", "Compliance management"],
      iot: ["Connected device management", "Real-time monitoring", "Predictive maintenance"],
      "machine-learning": ["Pattern recognition", "Predictive analytics", "Personalization"],
      web3: ["Decentralized finance", "NFT marketplaces", "DAO governance"],
      quantum: ["Cryptographic security", "Optimization problems", "Material science"],
      robotics: ["Manufacturing automation", "Service robots", "Autonomous systems"],
      fintech: ["Digital payments", "Risk assessment", "Regulatory compliance"]
    };

    return highlights[category] || ["Industry innovation", "Technology adoption", "Market transformation"];
  }

  // Create content card
  function createContentCard(item) {
    const card = document.createElement('div');
    card.className = 'content-card';

    const highlights = generateHighlights(item.category, item.type);

    // Special handling for YouTube videos
    if (item.type === 'youtube') {
      card.innerHTML = `
          <div class="card-header">
            <span class="card-type ${item.type}">YOUTUBE</span>
            <span class="card-category">${categoryLabels[item.category] || item.category}</span>
            <h3 class="card-title">${item.title}</h3>
            <div class="card-source">${item.channel}</div>
            <div class="card-date">${new Date(item.publishedAt || Date.now()).toLocaleDateString()}</div>
          </div>
          <div class="card-body">
            <div class="youtube-video-container">
              <div class="youtube-thumbnail" onclick="playYouTubeVideo('${item.videoId}', '${item.title}')">
                <img src="${item.thumbnail}" alt="${item.title}" class="video-thumbnail">
                <div class="play-button">
                  <svg width="60" height="60" fill="none" stroke="#fff" stroke-width="2" viewBox="0 0 24 24">
                    <polygon points="5,3 19,12 5,21"></polygon>
                  </svg>
                </div>
                <div class="video-duration">${item.duration}</div>
              </div>
            </div>
            <div class="video-stats">
              <span class="stat-item">
                <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
                ${(item.views / 1000).toFixed(1)}K views
              </span>
              <span class="stat-item">
                <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path d="M14 9V5a3 3 0 0 0-6 0v4"></path>
                  <rect x="2" y="9" width="20" height="12" rx="2" ry="2"></rect>
                </svg>
                ${(item.likes / 1000).toFixed(1)}K likes
              </span>
              <span class="stat-item">
                <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
                  <polyline points="16,6 12,2 8,6"></polyline>
                  <line x1="12" y1="2" x2="12" y2="15"></line>
                </svg>
                ${(item.shares / 1000).toFixed(1)}K shares
              </span>
            </div>
            <p class="card-summary">${item.description}</p>
            <div class="card-highlights">
              <div class="highlights-title">Industry Use Cases:</div>
              <ul class="highlights-list">
                ${highlights.map(h => `<li>${h}</li>`).join('')}
              </ul>
            </div>
            <div class="card-actions">
              <button class="card-action-btn primary" onclick="playYouTubeVideo('${item.videoId}', '${item.title}')">Watch Video</button>
              <button class="card-action-btn explain" onclick="explainContent('${item.title}', '${item.description}', 'youtube')">Explain</button>
              <button class="card-action-btn" onclick="shareContent('${item.title}', 'https://youtube.com/watch?v=${item.videoId}')">Share</button>
            </div>
          </div>
        `;
    } else if (item.type === 'linkedin-news') {
      // LinkedIn news cards
      card.innerHTML = `
          <div class="card-header">
            <span class="card-type ${item.type}">LINKEDIN NEWS</span>
            <span class="card-category">${categoryLabels[item.category] || item.category}</span>
            <h3 class="card-title">${item.content.title}</h3>
            <div class="linkedin-author">
              <img src="${item.profileImage || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop&crop=face'}" alt="${item.name}" class="author-avatar">
              <div class="author-info">
                <div class="author-name">${item.name}</div>
                <div class="author-title">${item.title}</div>
                <div class="author-followers">${item.followers} followers</div>
              </div>
            </div>
            <div class="card-date">${new Date(item.content.date).toLocaleDateString()}</div>
          </div>
          <div class="card-body">
            <p class="card-summary">${item.content.summary}</p>
            <div class="linkedin-engagement">
              <span class="engagement-stats">${item.content.engagement}</span>
            </div>
            <div class="card-highlights">
              <div class="highlights-title">Industry Use Cases:</div>
              <ul class="highlights-list">
                ${highlights.map(h => `<li>${h}</li>`).join('')}
              </ul>
            </div>
            <div class="card-actions">
              <a href="${item.content.url}" target="_blank" class="card-action-btn primary">View on LinkedIn</a>
              <button class="card-action-btn explain" onclick="explainContent('${item.content.title}', '${item.content.summary}', 'linkedin-news')">Explain</button>
              <button class="card-action-btn" onclick="shareContent('${item.content.title}', '${item.content.url}')">Share</button>
            </div>
          </div>
        `;
    } else if (item.type === 'linkedin-course') {
      // LinkedIn course cards
      card.innerHTML = `
          <div class="card-header">
            <span class="card-type ${item.type}">LINKEDIN COURSE</span>
            <span class="card-category">${categoryLabels[item.category] || item.category}</span>
            <h3 class="card-title">${item.courseTitle || item.title}</h3>
            <div class="course-instructor">${item.instructor}</div>
            <div class="card-date">Free Course</div>
          </div>
          <div class="card-body">
            <div class="course-image-container">
              <img src="${item.courseImage || 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=320&h=180&fit=crop&crop=center'}" alt="${item.courseTitle || item.title}" class="course-image">
            </div>
            <div class="course-details">
              <div class="course-meta">
                <span class="course-duration">⏱️ ${item.duration}</span>
                <span class="course-level">📚 ${item.level}</span>
                <span class="course-rating">⭐ ${item.rating}</span>
                <span class="course-enrollment">👥 ${item.enrollment}</span>
              </div>
            </div>
            <p class="card-summary">${item.description}</p>
            <div class="course-topics">
              <div class="topics-title">Topics Covered:</div>
              <div class="topics-list">
                ${item.topics.map(topic => `<span class="topic-tag">${topic}</span>`).join('')}
              </div>
            </div>
            <div class="card-highlights">
              <div class="highlights-title">Industry Use Cases:</div>
              <ul class="highlights-list">
                ${highlights.map(h => `<li>${h}</li>`).join('')}
              </ul>
            </div>
            <div class="card-actions">
              <a href="${item.applicationUrl}" target="_blank" class="card-action-btn primary">Apply for Free Course</a>
              <button class="card-action-btn explain" onclick="explainContent('${item.courseTitle || item.title}', '${item.description}', 'linkedin-course')">Explain</button>
              <a href="${item.courseUrl}" target="_blank" class="card-action-btn">View Course Details</a>
            </div>
          </div>
        `;
    } else {
      // Regular content cards
      card.innerHTML = `
          <div class="card-header">
            <span class="card-type ${item.type}">${item.type.toUpperCase()}</span>
            <span class="card-category">${categoryLabels[item.category] || item.category}</span>
            <h3 class="card-title">${item.title}</h3>
            <div class="card-source">${item.source || item.author || 'Unknown'}</div>
            <div class="card-date">${new Date(item.date || Date.now()).toLocaleDateString()}</div>
          </div>
          <div class="card-body">
            <p class="card-summary">${item.content || item.description || item.abstract || 'No description available.'}</p>
            <div class="card-highlights">
              <div class="highlights-title">Industry Use Cases:</div>
              <ul class="highlights-list">
                ${highlights.map(h => `<li>${h}</li>`).join('')}
              </ul>
            </div>
            <div class="card-actions">
              <a href="${item.url}" target="_blank" class="card-action-btn primary">View ${item.type}</a>
              <button class="card-action-btn explain" onclick="explainContent('${item.title}', '${item.content || item.description || item.abstract || 'No description available.'}', '${item.type}')">Explain</button>
              <button class="card-action-btn" onclick="shareContent('${item.title}', '${item.url}')">Share</button>
            </div>
          </div>
        `;
    }

    return card;
  }

  // Share content
  function shareContent(title, url) {
    if (navigator.share) {
      navigator.share({
        title: title,
        url: url
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(`${title}\n${url}`);
      alert('Link copied to clipboard!');
    }
  }

  // Explain content in chatbox
  function explainContent(title, content, type) {
    // Get chat input and send button
    const chatInput = document.querySelector('.chatbox-input');
    const sendBtn = document.querySelector('.chatbox-send');

    if (!chatInput || !sendBtn) {
      alert('Chatbox not available. Please refresh the page.');
      return;
    }

    // Create explanation prompt
    const prompt = `Please explain this ${type} content in detail:\n\nTitle: ${title}\n\nContent: ${content}\n\nPlease provide:\n1. A clear explanation of the main concepts\n2. Key takeaways and insights\n3. How this relates to current industry trends\n4. Practical applications and use cases`;

    // Set the prompt in chat input
    chatInput.value = prompt;

    // Trigger the send button to send the message
    sendBtn.click();

    // Scroll chatbox to bottom to show the new message
    const chatMessages = document.querySelector('.chatbox-messages');
    if (chatMessages) {
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Show a brief notification
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #4caf50;
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        z-index: 10000;
        font-size: 14px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      `;
    notification.textContent = `Content sent to AI chat for explanation`;
    document.body.appendChild(notification);

    // Remove notification after 3 seconds
    setTimeout(() => {
      if (document.body.contains(notification)) {
        document.body.removeChild(notification);
      }
    }, 3000);
  }

  // Play YouTube video in modal
  function playYouTubeVideo(videoId, title) {
    // Validate video ID
    if (!videoId || videoId.length < 10) {
      alert('Invalid video ID. Please try again.');
      return;
    }
    // Create modal for video player
    const modal = document.createElement('div');
    modal.className = 'youtube-modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: rgba(0, 0, 0, 0.9);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
      `;
    modal.innerHTML = `
        <div class="video-modal-content" style="
          background: #000;
          border-radius: 12px;
          max-width: 90vw;
          max-height: 90vh;
          position: relative;
        ">
          <button class="close-video-btn" style="
            position: absolute;
            top: -40px;
            right: 0;
            background: none;
            border: none;
            color: white;
            font-size: 24px;
            cursor: pointer;
            z-index: 10001;
          ">&times;</button>
          <div class="video-title" style="
            color: white;
            padding: 16px;
            font-size: 18px;
            font-weight: 600;
            text-align: center;
          ">${title}</div>
          <div class="video-player" style="
            width: 100%;
            height: 0;
            padding-bottom: 56.25%;
            position: relative;
          ">
            <iframe 
              src="https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1" 
              frameborder="0" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
              allowfullscreen
              style="
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                border-radius: 0 0 12px 12px;
              "
            ></iframe>
          </div>
          <div class="video-info" style="
            color: white;
            padding: 16px;
            font-size: 14px;
            text-align: center;
            opacity: 0.8;
          ">
            <p>Video ID: ${videoId}</p>
            <p>If the video doesn't load, it may be unavailable or restricted.</p>
          </div>
        </div>
      `;
    document.body.appendChild(modal);
    // Close modal functionality
    const closeBtn = modal.querySelector('.close-video-btn');
    closeBtn.addEventListener('click', () => {
      document.body.removeChild(modal);
    });
    // Close on background click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        document.body.removeChild(modal);
      }
    });
    // Close on escape key
    document.addEventListener('keydown', function closeOnEscape(e) {
      if (e.key === 'Escape') {
        if (document.body.contains(modal)) {
          document.body.removeChild(modal);
        }
        document.removeEventListener('keydown', closeOnEscape);
      }
    });
  }

  // Filter content based on timeline
  function filterByTimeline(content, timeline) {
    const now = new Date();
    const timelineHours = {
      '24h': 24,
      '48h': 48,
      '1w': 168,
      '1m': 720
    };

    const cutoffTime = new Date(now.getTime() - (timelineHours[timeline] * 60 * 60 * 1000));

    return content.filter(item => {
      const itemDate = new Date(item.date || Date.now());
      return itemDate >= cutoffTime;
    });
  }

  // Legacy fetchAndDisplayContent removed.
  // Logic is now handled by fetchAIContent and infinite scroll.

  // Infinite scroll variables
  let currentPage = 0;
  let isLoading = false;
  let hasMoreContent = true;
  let allContent = [];
  let displayedContentIds = new Set(); // Track displayed content to prevent duplicates
  let currentCategories = [];
  let currentTimeline = '48h';
  let currentContentType = 'all';

  // Display content in grid with infinite scroll
  function displayContent(content, append = false) {
    if (!append) {
      contentContainer.innerHTML = '';
      currentPage = 0;
      allContent = [];
      displayedContentIds.clear(); // Clear displayed content tracking
      hasMoreContent = true;
    }

    if (content.length === 0 && !append) {
      noContent.style.display = 'block';
      contentContainer.style.display = 'none';
      return;
    }

    noContent.style.display = 'none';
    contentContainer.style.display = 'grid';

    // Filter out already displayed content
    const uniqueContent = content.filter(item => {
      const contentId = generateContentId(item);
      if (displayedContentIds.has(contentId)) {
        return false;
      }
      displayedContentIds.add(contentId);
      return true;
    });

    uniqueContent.forEach(item => {
      const card = createContentCard(item);
      contentContainer.appendChild(card);
    });

    allContent = [...allContent, ...uniqueContent];

    // Setup infinite scroll if not already done
    if (!append) {
      setupInfiniteScroll();
    }
  }

  // Generate unique content ID
  function generateContentId(item) {
    if (item.type === 'youtube') {
      return `youtube-${item.videoId}`;
    } else if (item.type === 'linkedin-news') {
      return `linkedin-news-${item.content.url}`;
    } else if (item.type === 'linkedin-course') {
      return `linkedin-course-${item.courseUrl}`;
    } else if (item.type === 'github') {
      return `github-${item.url}`;
    } else if (item.type === 'research') {
      return `research-${item.url}`;
    } else if (item.type === 'books') {
      return `books-${item.url}`;
    } else if (item.type === 'news') {
      return `news-${item.url}`;
    }
    // Fallback to title and type
    return `${item.type}-${item.title}`;
  }

  // Infinite scroll functionality
  function setupInfiniteScroll() {
    // Remove existing sentinel if any
    const existingSentinel = document.querySelector('.scroll-sentinel');
    if (existingSentinel) {
      existingSentinel.remove();
    }

    // Create intersection observer for infinite scroll
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !isLoading && hasMoreContent) {
          loadMoreContent();
        }
      });
    }, {
      rootMargin: '100px'
    });

    // Create sentinel element for infinite scroll
    const sentinel = document.createElement('div');
    sentinel.className = 'scroll-sentinel';
    sentinel.style.cssText = `
        height: 20px;
        width: 100%;
        grid-column: 1 / -1;
        display: flex;
        justify-content: center;
        align-items: center;
        padding: 20px;
      `;
    contentContainer.appendChild(sentinel);

    observer.observe(sentinel);
  }

  // Load more content
  async function loadMoreContent() {
    if (isLoading || !hasMoreContent) return;

    isLoading = true;
    currentPage++;

    // Show loading indicator
    const loadingIndicator = document.createElement('div');
    loadingIndicator.className = 'loading-indicator';
    loadingIndicator.style.cssText = `
        grid-column: 1 / -1;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12px;
        padding: 32px;
        color: #666;
      `;
    loadingIndicator.innerHTML = `
        <div class="loading-spinner"></div>
        <p>Loading more content...</p>
      `;
    contentContainer.appendChild(loadingIndicator);

    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Fetch more content based on current categories and timeline
      const moreContent = await fetchContentForPage(currentPage, currentCategories, currentTimeline, currentContentType);

      if (moreContent.length === 0) {
        hasMoreContent = false;
        // Show end of content message
        const endMessage = document.createElement('div');
        endMessage.className = 'end-of-content';
        endMessage.style.cssText = `
            grid-column: 1 / -1;
            text-align: center;
            padding: 48px 24px;
            color: #666;
          `;
        endMessage.innerHTML = `
            <div class="end-message">
              <svg width="48" height="48" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path d="M9 12l2 2 4-4"></path>
                <path d="M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9z"></path>
              </svg>
              <h3>You've reached the end!</h3>
              <p>No more content available for the selected categories.</p>
              <button onclick="resetInfiniteScroll()" class="reset-btn" style="
                background: #1d9bf0;
                color: white;
                border: none;
                padding: 12px 24px;
                border-radius: 8px;
                cursor: pointer;
                margin-top: 16px;
                font-weight: 600;
              ">Load Fresh Content</button>
            </div>
          `;
        contentContainer.appendChild(endMessage);
      } else {
        // Remove loading indicator and add new content
        contentContainer.removeChild(loadingIndicator);
        displayContent(moreContent, true);
      }
    } catch (error) {
      console.error('Error loading more content:', error);
      contentContainer.removeChild(loadingIndicator);
    } finally {
      isLoading = false;
    }
  }

  // Generate dynamic content for infinite scroll
  async function fetchContentForPage(page, categories, timeline, contentType) {
    const pageSize = 8;
    const newContent = [];

    // Generate more content based on page number to simulate infinite data
    const baseMultiplier = page * 3; // Increase variety with each page

    for (const category of categories) {
      // Generate news content
      if (contentType === 'all' || contentType === 'news') {
        const newsItems = generateDynamicNews(category, page, baseMultiplier);
        newContent.push(...newsItems);
      }

      // Generate GitHub projects
      if (contentType === 'all' || contentType === 'github') {
        const githubItems = generateDynamicGitHub(category, page, baseMultiplier);
        newContent.push(...githubItems);
      }

      // Generate research papers
      if (contentType === 'all' || contentType === 'research') {
        const researchItems = generateDynamicResearch(category, page, baseMultiplier);
        newContent.push(...researchItems);
      }

      // Generate books
      if (contentType === 'all' || contentType === 'books') {
        const booksItems = generateDynamicBooks(category, page, baseMultiplier);
        newContent.push(...booksItems);
      }

      // Generate YouTube videos
      if (contentType === 'all' || contentType === 'youtube') {
        const youtubeItems = generateDynamicYouTube(category, page, baseMultiplier);
        newContent.push(...youtubeItems);
      }

      // Generate LinkedIn content
      if (contentType === 'all' || contentType === 'linkedin') {
        const linkedinItems = generateDynamicLinkedIn(category, page, baseMultiplier);
        newContent.push(...linkedinItems);
      }
    }

    // Filter out already displayed content
    const uniqueContent = newContent.filter(item => {
      const contentId = generateContentId(item);
      return !displayedContentIds.has(contentId);
    });

    return shuffleArray(uniqueContent).slice(0, pageSize);
  }

  // Generate dynamic news content
  function generateDynamicNews(category, page, multiplier) {
    const now = Date.now();
    const newsTemplates = [
      {
        title: `Latest ${categoryLabels[category]} Breakthrough: Page ${page} - ${now}`,
        source: `TechNews ${page}`,
        content: `New developments in ${categoryLabels[category]} are reshaping the industry. This is page ${page} content with unique insights.`,
        url: "https://www.bbc.com/news/technology", // Real news URL
        date: new Date(now - (page * 86400000)).toISOString(),
        type: 'news',
        category: category
      },
      {
        title: `${categoryLabels[category]} Innovation Update #${page} - ${now}`,
        source: `Innovation Daily ${page}`,
        content: `Exploring the latest innovations in ${categoryLabels[category]} technology. Page ${page} brings fresh perspectives.`,
        url: "https://www.cnn.com/business/tech", // Real news URL
        date: new Date(now - (page * 86400000)).toISOString(),
        type: 'news',
        category: category
      },
      {
        title: `The Future of ${categoryLabels[category]}: Page ${page} Analysis - ${now}`,
        source: `Future Tech ${page}`,
        content: `Comprehensive analysis of ${categoryLabels[category]} trends and future implications. Page ${page} insights.`,
        url: "https://www.reuters.com/technology/", // Real news URL
        date: new Date(now - (page * 86400000)).toISOString(),
        type: 'news',
        category: category
      }
    ];
    return newsTemplates;
  }

  // Generate dynamic GitHub projects
  function generateDynamicGitHub(category, page, multiplier) {
    const now = Date.now();
    const githubTemplates = [
      {
        title: `${categoryLabels[category]} Project v${page} - ${now}`,
        author: `Developer${page}`,
        description: `Advanced ${categoryLabels[category]} implementation with new features. Version ${page + multiplier}.`,
        url: `https://github.com/developer${page}/${category}-project-v${page + multiplier}-${now}`,
        stars: 100 + (page * 50),
        forks: 20 + (page * 10),
        language: 'JavaScript',
        type: 'github',
        category: category
      },
      {
        title: `${categoryLabels[category]} Framework ${page} - ${now}`,
        author: `TechOrg${page}`,
        description: `Modern framework for ${categoryLabels[category]} development. Release ${page + multiplier}.`,
        url: `https://github.com/techorg${page}/${category}-framework-${page + multiplier}-${now}`,
        stars: 250 + (page * 75),
        forks: 45 + (page * 15),
        language: 'Python',
        type: 'github',
        category: category
      }
    ];
    return githubTemplates;
  }

  // Generate dynamic research papers
  function generateDynamicResearch(category, page, multiplier) {
    const now = Date.now();
    const researchTemplates = [
      {
        title: `Advanced ${categoryLabels[category]} Research: Study ${page} - ${now}`,
        authors: [`Dr. Researcher${page}`, `Prof. Expert${page}`],
        abstract: `Comprehensive study on ${categoryLabels[category]} applications. Research paper ${page + multiplier}.`,
        url: `https://research${page}.edu/${category}-study-${page + multiplier}-${now}`,
        citations: 50 + (page * 25),
        journal: `Journal of ${categoryLabels[category]} Studies`,
        type: 'research',
        category: category
      },
      {
        title: `${categoryLabels[category]} Innovation: Paper ${page} - ${now}`,
        authors: [`Dr. Innovator${page}`, `Dr. Scientist${page}`],
        abstract: `Innovative approaches to ${categoryLabels[category]} challenges. Paper ${page + multiplier}.`,
        url: `https://innovation${page}.edu/${category}-innovation-${page + multiplier}-${now}`,
        citations: 75 + (page * 30),
        journal: `Innovation in ${categoryLabels[category]}`,
        type: 'research',
        category: category
      }
    ];
    return researchTemplates;
  }

  // Generate dynamic books
  function generateDynamicBooks(category, page, multiplier) {
    const now = Date.now();
    const bookTemplates = [
      {
        title: `${categoryLabels[category]} Mastery: Volume ${page} - ${now}`,
        author: `Author${page}`,
        description: `Comprehensive guide to ${categoryLabels[category]}. Volume ${page + multiplier} of the series.`,
        url: `https://books${page}.com/${category}-mastery-${page + multiplier}-${now}`,
        rating: 4.5 + (page * 0.1),
        pages: 300 + (page * 50),
        type: 'books',
        category: category
      },
      {
        title: `The ${categoryLabels[category]} Handbook: Edition ${page} - ${now}`,
        author: `Expert${page}`,
        description: `Practical handbook for ${categoryLabels[category]} professionals. Edition ${page + multiplier}.`,
        url: `https://handbooks${page}.com/${category}-handbook-${page + multiplier}-${now}`,
        rating: 4.3 + (page * 0.1),
        pages: 250 + (page * 40),
        type: 'books',
        category: category
      }
    ];
    return bookTemplates;
  }

  // Generate dynamic YouTube videos
  function generateDynamicYouTube(category, page, multiplier) {
    const now = Date.now();
    const videoTemplates = [
      {
        title: `${categoryLabels[category]} Tutorial: Episode ${page} - ${now}`,
        channel: `TechChannel${page}`,
        videoId: `video${category}-${page}-${multiplier}-${now}`,
        views: 10000 + (page * 5000),
        likes: 500 + (page * 100),
        shares: 100 + (page * 25),
        duration: `${10 + page}:${30 + (page * 5)}`,
        thumbnail: `https://images.unsplash.com/photo-${1677442136019 + page}?w=320&h=180&fit=crop&crop=center`,
        description: `Learn ${categoryLabels[category]} with this comprehensive tutorial. Episode ${page + multiplier}.`,
        publishedAt: new Date(now - (page * 86400000)).toISOString(),
        type: 'youtube',
        category: category
      },
      {
        title: `${categoryLabels[category]} Deep Dive: Part ${page} - ${now}`,
        channel: `ExpertChannel${page}`,
        videoId: `deepdive${category}-${page}-${multiplier}-${now}`,
        views: 15000 + (page * 6000),
        likes: 750 + (page * 150),
        shares: 150 + (page * 30),
        duration: `${15 + page}:${45 + (page * 5)}`,
        thumbnail: `https://images.unsplash.com/photo-${1485827404703 + page}?w=320&h=180&fit=crop&crop=center`,
        description: `Deep dive into ${categoryLabels[category]} concepts. Part ${page + multiplier}.`,
        publishedAt: new Date(now - (page * 86400000)).toISOString(),
        type: 'youtube',
        category: category
      }
    ];
    return videoTemplates;
  }

  // Generate dynamic LinkedIn content
  function generateDynamicLinkedIn(category, page, multiplier) {
    const now = Date.now();
    const linkedinTemplates = [
      {
        name: `Expert${page}`,
        title: `${categoryLabels[category]} Specialist`,
        followers: `${(page + 1)}.${multiplier}M`,
        profileImage: `https://images.unsplash.com/photo-${1507003211169 + page}?w=60&h=60&fit=crop&crop=face`,
        type: 'linkedin-news',
        content: {
          title: `${categoryLabels[category]} Trends: Update ${page} - ${now}`,
          summary: `Latest trends in ${categoryLabels[category]} industry. Update ${page + multiplier} insights.`,
          engagement: `${(page + 1)}.${multiplier}K reactions, ${page}K comments`,
          date: new Date(now - (page * 86400000)).toISOString(),
          url: `https://www.linkedin.com/posts/expert${page}_${category}-trends-${page + multiplier}-${now}`,
          category: category
        }
      },
      {
        name: `Instructor${page}`,
        title: `${categoryLabels[category]} Course Creator`,
        followers: `${(page + 2)}.${multiplier}M`,
        profileImage: `https://images.unsplash.com/photo-${1472099645785 + page}?w=60&h=60&fit=crop&crop=face`,
        type: 'linkedin-course',
        courseTitle: `${categoryLabels[category]} Advanced Course ${page} - ${now}`,
        instructor: `Instructor${page}`,
        duration: `${4 + page} hours`,
        level: page % 2 === 0 ? 'Intermediate' : 'Advanced',
        description: `Advanced course on ${categoryLabels[category]}. Course ${page + multiplier}.`,
        topics: [`${categoryLabels[category]} Fundamentals`, `Advanced Techniques`, `Real-world Applications`],
        enrollment: `${(page + 5)}K+ enrolled`,
        rating: `${4.5 + page * 0.1}/5`,
        courseUrl: `https://www.linkedin.com/learning/${category}-course-${page + multiplier}-${now}`,
        applicationUrl: `https://www.linkedin.com/learning/apply/${category}-course-${page + multiplier}-${now}`,
        category: category,
        courseImage: `https://images.unsplash.com/photo-${1677442136019 + page}?w=320&h=180&fit=crop&crop=center`
      }
    ];
    return linkedinTemplates;
  }

  // Shuffle array function
  function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  // Reset infinite scroll
  function resetInfiniteScroll() {
    currentPage = 0;
    isLoading = false;
    hasMoreContent = true;
    allContent = [];
    displayedContentIds.clear(); // Clear displayed content tracking

    // Remove end message
    const endMessage = document.querySelector('.end-of-content');
    if (endMessage) {
      endMessage.remove();
    }

    // Reload initial content
    fetchAndDisplayContent();
  }

  // Show error message
  function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
        position: fixed; top: 20px; right: 20px; background: #f44336; 
        color: white; padding: 16px; border-radius: 8px; z-index: 10000;
      `;
    errorDiv.textContent = message;
    document.body.appendChild(errorDiv);

    setTimeout(() => {
      errorDiv.remove();
    }, 5000);
  }

  // Event listeners for multi-select
  if (selectedCategories) {
    selectedCategories.addEventListener('click', toggleCategoryDropdown);
  }

  // Handle checkbox changes
  document.querySelectorAll('.category-option input[type="checkbox"]').forEach(checkbox => {
    checkbox.addEventListener('change', function () {
      const category = this.closest('.category-option').dataset.value;
      handleCategoryCheckbox(category, this.checked);
    });
  });

  // Close dropdown when clicking outside
  document.addEventListener('click', function (e) {
    if (!selectedCategories.contains(e.target) && !categoryDropdown.contains(e.target)) {
      categoryDropdown.style.display = 'none';
      selectedCategories.classList.remove('focused');
    }
  });

  // Event listeners for other controls
  // listeners for fetchContentBtn are already defined above near fetchAIContent

  if (timelineFilter) {
    timelineFilter.addEventListener('change', () => {
      resetInfiniteScroll();
      if (selectedTechCategories.length > 0) {
        fetchAIContent(selectedTechCategories, timelineFilter.value, contentFilter.value, 1);
      }
    });
  }

  if (contentFilter) {
    contentFilter.addEventListener('change', () => {
      resetInfiniteScroll();
      if (selectedTechCategories.length > 0) {
        fetchAIContent(selectedTechCategories, timelineFilter.value, contentFilter.value, 1);
      }
    });
  }

  // Initialize
  updateSelectedCategoriesDisplay();
}); 