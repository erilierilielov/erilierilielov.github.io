// =====================================
// 1. HTML 요소 선택
// =====================================

const screen = document.querySelector(".start-screen");
const message = document.querySelector(".click-message");


// =====================================
// 2. 화면 클릭 이벤트
// =====================================

// 화면을 클릭하면 안내 문구가 나타남
screen.addEventListener("click", function () {
    message.classList.add("is-visible");
});

// Start the satellite zoom after the classroom transition.
const roadImage = document.querySelector(".road-image");
screen.addEventListener("animationend", function (event) {
    if (event.animationName !== "classroomZoomOut") return;
    document.body.classList.add("road-transition");
    window.scrollTo(0, 0);
});
roadImage.addEventListener("animationend", function (event) {
    if (event.animationName !== "roadZoomOut") return;
    document.body.classList.add("road-intro");
    document.body.classList.remove("road-transition");
    window.scrollTo(0, 0);
});
const roadScreen = document.querySelector(".road-screen");
roadScreen.addEventListener("animationend", function (event) {
    if (event.animationName !== "roadSideCover" || event.pseudoElement !== "::before") return;
    document.documentElement.classList.add("road-ready");
    document.body.classList.add("road-ready");
    document.body.classList.remove("road-intro");
    window.scrollTo(0, 0);
});


// Scene 4: labels are anchored to the map, not the viewport.
const distanceLabels = [...document.querySelectorAll('.road-stat')];
const distanceStops = [.12, .34, .56, .78, 1];
let endReached = false;
function updateDistanceLabels() {
    if (!document.body.classList.contains('road-ready') || endReached) return;
    const viewport = document.documentElement.clientHeight;
    const travel = Math.max(0, roadScreen.offsetHeight - viewport);
    const progress = travel ? Math.max(0, Math.min(1, window.scrollY / travel)) : 0;
    distanceLabels.forEach((label, i) => {
        label.style.top = `${viewport / 2 + travel * distanceStops[i]}px`;
        // Once revealed, keep the label visible when scrolling back up.
        if (progress >= distanceStops[i] - .002) label.classList.add('stat-visible');
    });
    if (travel > 0 && window.scrollY >= travel - 2) {
        endReached = true;
        distanceLabels[4].classList.add('stat-visible');
        window.scrollTo(0, travel);
        document.documentElement.classList.add('road-end-lock');
        // Allow the final label to fade in and remain visible for two seconds.
        setTimeout(() => {
            document.body.classList.add('road-summary-stage');
            setTimeout(() => {
                document.body.classList.add('road-summary-visible');
                setTimeout(beginBedroomSequence, 2300);
            }, 300);
        }, 2300);
    }
}
window.addEventListener('scroll', updateDistanceLabels, { passive: true });
window.addEventListener('resize', updateDistanceLabels);
roadScreen.addEventListener('animationend', event => {
    if (event.animationName === 'roadSideCover' && event.pseudoElement === '::before') {
        requestAnimationFrame(updateDistanceLabels);
    }
});

// Scene 5: summary, questions, then satellite-to-bedroom transition.
function beginBedroomSequence() {
    const body = document.body;
    body.classList.remove('road-summary-visible');
    setTimeout(() => body.classList.add('question-one-visible'), 600);
    setTimeout(() => body.classList.add('question-two-visible'), 2900);
    setTimeout(() => body.classList.add('questions-out'), 5900);
    setTimeout(() => {
        // Reference crop matched to roadview.png (886 × 2048).
        const rect = roadImage.getBoundingClientRect();
        const targetX = rect.width * (430 / 886);
        const targetY = rect.height * (1889 / 2048);
        roadImage.style.transformOrigin = `${targetX}px ${targetY}px`;
        // Pan the matched building to the viewport centre as the map zooms.
        roadImage.style.setProperty('--target-pan-x', `${window.innerWidth / 2 - rect.left - targetX}px`);
        roadImage.style.setProperty('--target-pan-y', `${window.innerHeight / 2 - rect.top - targetY}px`);
        body.classList.add('bedroom-transition');
    }, 6200);
    setTimeout(() => body.classList.add('bedroom-complete'), 6600);
}

// Scene 7 begins only when the bedroom title has finished fading out.
const bedroomScene = document.querySelector('.bedroom-scene');
const bedroomTitle = document.querySelector('.bedroom-title');
bedroomTitle.addEventListener('animationend', event => {
    if (event.animationName === 'bedroomTitleInOut') {
        document.body.classList.add('sleep-factor-active');
    }
});
bedroomScene.addEventListener('click', () => {
    const body = document.body;
    if (!body.classList.contains('sleep-factor-active') || body.classList.contains('sleep-factor-exiting')) return;
    body.classList.add('sleep-factor-exiting');
    setTimeout(() => {
        body.classList.remove('sleep-factor-active', 'sleep-factor-exiting');
        // Next factor will be attached here in the next scene.
        bedroomScene.dispatchEvent(new CustomEvent('sleepfactorend'));
    }, 300);
});

// Scene 8: family responsibilities.
let familyTimer;
bedroomScene.addEventListener('sleepfactorend', () => {
    document.body.classList.add('family-active');
    familyTimer = setTimeout(() => {
        document.body.classList.add('family-markers-out');
        familyTimer = setTimeout(() => {
            document.body.classList.add('family-slide');
            familyTimer = setTimeout(() => document.body.classList.add('family-boxes-ready'), 1300);
        }, 300);
    }, 2800);
});
bedroomScene.addEventListener('click', () => {
    const body = document.body;
    if (!body.classList.contains('family-boxes-ready') || body.classList.contains('family-exiting')) return;
    body.classList.add('family-exiting');
    setTimeout(() => bedroomScene.dispatchEvent(new CustomEvent('familyfactorend')), 300);
});


// Scene 9: start after the family label and marker have faded out.
bedroomScene.addEventListener('familyfactorend', () => {
    const body = document.body;
    body.classList.add('departure-slide');
    setTimeout(() => {
        body.classList.add('departure-travel');
        // Complete the crossfade, then hold the running image for half a second.
        setTimeout(() => body.classList.add('departure-pan'), 800);
    }, 3300); // 1.3s slide + 2s hold
}, { once: true });

// Scene 10: wait one second after the pan actually finishes.
const departureStrip = document.querySelector('.departure-travel-strip');
departureStrip.addEventListener('animationend', event => {
    if (event.target !== departureStrip || event.animationName !== 'departurePan') return;
    setTimeout(() => {
        document.body.classList.add('departure-bus-active');
        setTimeout(() => {
            document.body.classList.add('transport-out');
            setTimeout(() => {
                document.body.classList.add('other-factor-active');
                setTimeout(() => document.body.classList.add('other-factor-ready'), 1300);
            }, 2300); // fade-out + 2s pause
        }, 1500);
    }, 1000);
});

// Scene 11: accept a click only after the other factor has been visible for 1s.
bedroomScene.addEventListener('click', () => {
    const body = document.body;
    if (!body.classList.contains('other-factor-ready') || body.classList.contains('other-conclusion-visible')) return;
    body.classList.add('other-conclusion-visible');
    setTimeout(() => {
        body.classList.add('other-factor-out');
        setTimeout(() => body.classList.add('door-rush-active'), 300);
    }, 3300); // 0.3s conclusion fade-in + 3s hold
});

// Scene 13: start 200ms after the door opacity animation ends.
const doorRushImage = document.querySelector('.door-rush img');
doorRushImage.addEventListener('animationend', event => {
    if (event.animationName !== 'doorRushOpacity') return;
    setTimeout(() => document.body.classList.add('empty-classroom-active'), 200);
});

// Scene 14: two-second hold, dialogue, then invert the classroom.
const emptyClassroomImage = document.querySelector('.empty-classroom img');
emptyClassroomImage.addEventListener('animationend', event => {
    if (event.animationName !== 'emptyClassroomArrival') return;
    setTimeout(() => {
        document.body.classList.add('classroom-late');
        setTimeout(() => {
            document.body.classList.add('classroom-dialogue-visible');
            setTimeout(() => document.body.classList.add('classroom-negative'), 2000);
        }, 1300);
    }, 2000);
});

// Scene 16: reveal one line every two seconds after the impact title ends.
const impactTitle = document.querySelector('.classroom-impact-title');
const impactLines = document.querySelectorAll('.impact-statistics p');
impactTitle.addEventListener('animationend', event => {
    if (event.animationName !== 'classroomImpactTitle') return;
    impactLines.forEach((line, index) => {
        setTimeout(() => {
            document.body.classList.add('impact-darkening');
            emptyClassroomImage.style.setProperty('--impact-opacity', String(1 - (index + 1) / impactLines.length));
            line.classList.add('impact-line-visible');
        }, 1000 + 2000 * index);
    });
    setTimeout(() => {
        document.body.classList.add('impact-finale');
        const message = document.querySelector('.final-message > span');
        // Wait for the statistics fade to finish, then hold black for 2s.
        setTimeout(() => {
            message.textContent = '.';
            document.body.classList.add('final-dots-visible');
            setTimeout(() => message.textContent = '..', 600);
            setTimeout(() => message.textContent = '...', 1200);
            setTimeout(() => document.body.classList.remove('final-dots-visible'), 1600);
            setTimeout(() => {
                message.textContent = '지각하지 말자';
                document.body.classList.add('final-message-visible');
                setTimeout(() => document.body.classList.remove('final-message-visible'), 3000);
            }, 2600);
        }, 2300);
    }, 1000 + 2000 * (impactLines.length - 1) + 5000);
});
