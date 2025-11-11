const initTooltip = () => {
    const tooltips = document.querySelectorAll('[tooltipe]');

    tooltips.forEach(el =>{
        const text = el.getAttribute('tooltipe');

        tippy(el, {
            content: text,
            animation: 'fade',
            followCursor: true,
            arrow: false,
          });
    })
}


class CanvasManager {
    constructor() {
        this.canvasBody = document.querySelector('[canvasBody]');
        this.statusSchedule = status;
        this.year = new Date().getFullYear();
    }

    fillMonth(monthBody, monthName, currentYear) {
        const countDayMount = new Date(currentYear, monthName, 0).getDate();
        const fragment = document.createDocumentFragment();


        for(let i = 1; i <= countDayMount; i++){
            const el = document.createElement('div');
            const dayEl = document.createElement('p');
            const dateDay = `${currentYear}-${monthName < 10 ? "0" + monthName : monthName}-${i < 10 ? "0" + i : i}`;

            el.setAttribute('day', dateDay)
            el.classList.add("w-6", "h-6", "border", "border-gray-200", "rounded-md", "flex", "items-center", "justify-center");
            dayEl.textContent = i;
            dayEl.classList.add("font-Manrope", "font-normal", "text-sm", "cursor-default");

            const holiday = this.holidaysData.find(data => data.date.includes(dateDay));
            const weekDay = new Date(dateDay).getDay();
            
            if(holiday || weekDay === 6 || weekDay === 0){

                if(holiday !== undefined){
                    if(holiday.type === "holidays"){
                        dayEl.classList.add("text-red-400");
                        el.setAttribute("tooltipe", holiday.name)
                    }else{
                        el.setAttribute("tooltipe", holiday.name + " (сокращенный день)")
                        dayEl.classList.add("text-red-200");
                    }
                }else{
                    el.setAttribute("tooltipe", "Выходной")
                    dayEl.classList.add("text-red-400");
                }

            }else{
                dayEl.classList.add("text-black");
            }

            el.appendChild(dayEl);
            fragment.appendChild(el)
        }

        monthBody.appendChild(fragment);
    }

    daysToWeekStart(year, month) {
        // 1. Создаём дату: 1-е число указанного месяца и года
        const firstDay = new Date(year, (month - 1), 1); 
    
        // 2. Получаем день недели (0=воскресенье, 1=понедельник...6=суббота)
        const dayOfWeek = firstDay.getDay(); 
    
        // 3. Конвертируем в формат: понедельник = 0, воскресенье = 6
        return (dayOfWeek + 6) % 7; 
    }

    getUserInfo(id){
        return users.find(data => data.id === id); // todo api
    }

    async getHolidaysData(year = new Date().getFullYear()) {
    
        try {
            const response = await fetch(`https://calendar.kuzyak.in/api/calendar/${year}/holidays`)
            if (!response.ok) {
                throw new Error(`Ошибка HTTP: ${response.status}`);
            }

            const data = await response.json();
            const resultArray = [];
            for (const key in data) {
                if (Array.isArray(data[key])) {
                    const type = key; 
                    const processedArray = data[key].map(item => ({
                        ...item,
                        type: type
                    }));
                    resultArray.push(...processedArray);
                }
            }
            return resultArray;
        } catch (error) {
            console.error("Ошибка при получении данных:", error);
            throw error;
        }
    }

    initMonths(year){
        //const months = [];
        const parent = document.createElement('div');
        parent.classList.add("flex", "w-max", "rounded-md", "p-2", "gap-4");

        const fragment = document.createDocumentFragment();

        for(let i = 0; i <= 11; i++) {
            const monthNumber = i + 1;
            const monthEl = document.createElement('div');
            monthEl.classList.add("flex", "gap-2", "w-max");
            monthEl.setAttribute('month', monthNumber);
            this.fillMonth(monthEl, monthNumber, year)
            parent.append(monthEl);
        }
        parent.appendChild(fragment);
        return parent;
    }

    getDepartments() {

        // TODO: api
        return new Promise (resolve => {
            setTimeout(() => {
                let data = departments;
                if(this.departamentId !== undefined){
                    data = data.filter(item => item.id === this.departamentId);
                }
                resolve(data);
            }, 1000);
            
        })
    }

    updateYear(year){
        const oldcalendarEl = this.canvasBody.querySelectorAll('[calendar]');
        this.year = Number(year);
        this.monthsEl = this.initMonths(this.year);


        // clear old days
        oldcalendarEl.forEach(el => {
            
            while (el.firstChild) {
                el.removeChild(el.firstChild);
              }
        });

        this.observer.disconnect();

        const cards = document.querySelectorAll('[usercard]');

        cards.forEach((card) => this.observer.observe(card));
    }

    fillDepartments(){
        this.departments.forEach(department => {
            // получаем шаблон
            const templateDepartment = this.canvasBody.querySelector('[itemsTemplate]');
            const templateUserCard = this.canvasBody.querySelector('[userCardTemplate]');
            
            // клонируем шаблон департамента
            const departmentEL = templateDepartment.content.cloneNode(true);

            // установили название департамента
            const departmentTitle = departmentEL.querySelector('[department]');
            departmentTitle.textContent = department.name;
            departmentTitle.setAttribute('department', department.id);

            const usersListEl = departmentEL.querySelector('[users]');

            department.users.forEach(userId => {
                const userCard = this.getUserInfo(userId);

                if(userCard !== undefined) {

                    const userCardEl = templateUserCard.content.cloneNode(true);
                    // --- заполняем сотрудника ---
                    const userEl = userCardEl.querySelector('[user]');
                    const userLink = userEl.querySelector('a');
                    const userName = userEl.querySelector('[field="fio"]');
                    const userJob = userEl.querySelector('[field="jobTitle"]');
                    const img = userEl.querySelector('img');
                    userCardEl.querySelector('[userCard]').setAttribute('userCard', userCard.id);

                    if(img !== null) img.src = userCard.photo;
                    if(userName !== null) userName.textContent = userCard.fio;
                    if(userJob !== null) userJob.textContent = userCard.jobTitle;
                    if(userLink !== null) userLink.href= "/userCard/" + userCard.id;
                    // --- заполняем сотрудника ---

                    usersListEl.append(userCardEl);
                }
            })

            this.canvasBody.append(departmentEL);
        });

    }

    getCurrentUser(){
        return new Promise (resolve => {
            setTimeout(() => {
                resolve(users.find(data => data.id === 1));
            }, 1000);
            
        })
    }
    
    async initCanvas() {

        const url = new URL(window.location.href);

        if(url.searchParams.get('year') !== null) {
            this.year = Number(url.searchParams.get('year'));
        }

        if(url.searchParams.get('departamentId') !== null) {
            this.departamentId = Number(url.searchParams.get('departamentId'));
        }
        const selectYear = document.querySelector('[data-select="year"] input');

        selectYear.value = this.year;
        
        this.holidaysData = await this.getHolidaysData(this.year);
        this.departments = await this.getDepartments();

        if(this.departments.length === 1){
            const departmentsFilter = document.querySelector('[data-select="departaments"] input');
            departmentsFilter.setAttribute("data-id", this.departments[0].id)
            departmentsFilter.value = this.departments[0].name;
        }

        // создаем шаблон календаря
        this.monthsEl = this.initMonths(this.year);

        this.fillDepartments();

        // --- заполняем календарь ---

        const cards = document.querySelectorAll('[usercard]');

        const callback = (entries, observer) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                  const calendarEl = entry.target.querySelector('[calendar]');
                  const userId = Number(entry.target.getAttribute('userCard'));
                  calendarEl.append(this.monthsEl.cloneNode(true));

                  // навешиваем обработчик tooltipe
                  const tooltips = calendarEl.querySelectorAll('[tooltipe]');

                  tooltips.forEach(el =>{
                      const text = el.getAttribute('tooltipe');
              
                      tippy(el, {
                          content: text,
                          animation: 'fade',
                          followCursor: true,
                          arrow: false,
                        });
                  })
                  this.departments
                  this.fillUsersSchedule(entry.target, userId);
                // удаляем элемент из наблюдения
                observer.unobserve(entry.target)
              }
            })
          }

        this.observer = new IntersectionObserver(callback, {
            root: document.querySelector('[canvasScroll]'),
            rootMargin: '0px 0px 75px 0px',
            threshold: [0, 1],
        });
        
        cards.forEach((card) => this.observer.observe(card));

        // --- заполняем календарь ---
    }

    fillUsersSchedule(body, userId){
        const userCard = this.getUserInfo(userId);
        if(userCard !== undefined){
            if(userCard.schedule !== null) {
                const currentSchedule = userCard.schedule.find(schedule => schedule.year === this.year);
                const statusEl = body.querySelector('[scheduleStatus]');
                const statusLinkEl = statusEl.querySelector('a');


                if(currentSchedule !== undefined){
                    if(currentSchedule.statusId === 3){

                        currentSchedule.data.forEach((schedule) => {
                            const dateFrom = new Date(schedule.from);
                            const dateTo = new Date(schedule.to);
                            let currentDate = new Date(dateFrom);
                            while (currentDate <= dateTo) {
        
                                const dateEl = body.querySelector('[day="'+ currentDate.toISOString().slice(0, 10) +'"');
                                if(dateEl !== null) {
        
                                    dateEl.style.backgroundColor = "oklch(0.792 0.209 151.711)";
                                    dateEl.querySelector('p').classList.add('text-white');
        
                                    if(dateEl._tippy !== undefined){
                                        dateEl._tippy.setProps({
                                            content: "Отпуск"
                                        })
                                    }else{
                                        tippy(dateEl, {
                                            content: "Отпуск",
                                            animation: 'fade',
                                            followCursor: true,
                                            arrow: false,
                                          });
                                    }
                                }
        
                                currentDate.setDate(currentDate.getDate() + 1); // Переход к следующему дню
                            }
                        })
                    }

                    const status = this.statusSchedule.find(e => e.id === currentSchedule.statusId);
                    if(status !== undefined){
                        statusEl.style.backgroundColor = status.color;
                        tippy(statusEl, {
                            content: status.name,
                            animation: 'fade',
                            followCursor: true,
                            arrow: false,
                          });
                        statusLinkEl.setAttribute('href', '/userCard.html?approve&Id=' + userId);
                    }
                }else{
                    statusEl.style.backgroundColor = "#fff"
                    statusLinkEl.setAttribute('href', '/userCard.html?Id=' + userId);
                }

            }
            
        }
    }

    async updateDepartments(departmentId = undefined){
        // remove old depart
        const canvasBody = document.querySelector('[canvasbody]');
        canvasBody.querySelectorAll('article').forEach(article => {article.remove()});
        
        this.departamentId = departmentId;
        this.departments = await this.getDepartments();
        this.fillDepartments();

        this.observer.disconnect();

        const cards = document.querySelectorAll('[usercard]');

        cards.forEach((card) => this.observer.observe(card));

    }
}

document.addEventListener('DOMContentLoaded', function(){
    initSelect();
    
    const canvasManager = new CanvasManager();
    canvasManager.initCanvas();

    const selects = document.querySelectorAll('[data-select] input');
    const reset = document.querySelector('[reset]');
    const body = document.querySelector('[canvasscroll]');

    reset.addEventListener('click', () => {
        const body = document.querySelector('[canvasscroll]');
        body.scrollTo({top: 0, left: 0, behavior: 'smooth'});
        const selects = document.querySelectorAll('[data-select] input');
        // clear old style 
        const oldUser = document.querySelector('[usercard].border.border-primary.rounded-md.px-2');
        if(oldUser){
            oldUser.classList.remove('border', 'border-primary', 'rounded-md', 'px-2');
        }

        // clear old style 
        const oldMonth = document.querySelector('[month].border.border-primary.rounded-md');

        if(oldMonth){
            oldMonth.classList.remove('border', 'border-primary', 'rounded-md', 'px-2');
        }

        selects.forEach(select => select.value = '');
        canvasManager.updateDepartments()
        canvasManager.updateYear(new Date().getFullYear())
    });

    selects.forEach(select => {
        select.addEventListener('change', (e) => {
            const typeSelect = e.currentTarget.parentElement.getAttribute('data-select');
            const value = e.currentTarget.value;

            if(typeSelect === "employee"){
                if(value !== ""){
                    const elements = document.querySelectorAll('[usercard]');
                    const serchEl = Array.from(elements).find(el => el.textContent.includes(value));
                    if(serchEl){
                        // clear old style 
                        const oldUser = document.querySelector('[usercard].border.border-primary.rounded-md.px-2');
                        if(oldUser){
                            oldUser.classList.remove('border', 'border-primary', 'rounded-md', 'px-2');
                        }
                        serchEl.classList.add('border', 'border-primary', 'rounded-md', 'px-2');
                        const offset = 200; // Отступ в пикселях
                        const elementPosition = serchEl.getBoundingClientRect().top;
                        const offsetPosition = elementPosition + body.scrollTop  - offset;
                    
                        body.scrollTo({
                            top: offsetPosition,
                            behavior: 'smooth'
                        });
                    }
                }else{
                    // clear old style 
                    const oldUser = document.querySelector('[usercard].border.border-primary.rounded-md.px-2');
                    if(oldUser){
                        oldUser.classList.remove('border', 'border-primary', 'rounded-md', 'px-2');
                    }
                }
            }else if(typeSelect === "year"){
                canvasManager.updateYear(value);
            }else if(typeSelect === "departaments"){
                const id = Number(e.currentTarget.getAttribute('data-id'));

                canvasManager.updateDepartments(id)
                // const elements = document.querySelectorAll('[department]');
                // const serchEl = Array.from(elements).find(el => el.textContent.includes(value));
                // if(serchEl){
                //     const offset = 200; // Отступ в пикселях
                //     const elementPosition = serchEl.getBoundingClientRect().top;
                //     const offsetPosition = elementPosition + body.scrollTop  - offset;
                
                //     body.scrollTo({
                //         top: offsetPosition,
                //         behavior: 'smooth'
                //     });
                // }
                
            }else if(typeSelect === "month"){
                const elements = document.querySelectorAll('[monthValue]');
                let serchEl = Array.from(elements).find(el => el.textContent.includes(value));
                if(serchEl){
                    // clear old style 
                    const oldMonth = document.querySelector('[month].border.border-primary.rounded-md');

                    if(oldMonth){
                        oldMonth.classList.remove('border', 'border-primary', 'rounded-md', 'px-2');
                    }
                    // check active user 
                    const user = document.querySelector('[usercard].border.border-primary.rounded-md.px-2');
                    if(user){
                        const monthNumber = serchEl.getAttribute('monthValue');
                        const userMonth = user.querySelector('[month="'+ monthNumber +'"]');
                        if(userMonth){
                            userMonth.classList.add('border', 'border-primary', 'rounded-md');
                            serchEl = userMonth;
                        }
                    }

                    const offset = 200; // Отступ в пикселях
                    const elementPosition = serchEl.getBoundingClientRect().left;
                    const offsetPosition = elementPosition + body.scrollLeft - offset;
                
                    body.scrollTo({
                        left: offsetPosition,
                        behavior: 'smooth'
                    });
                }
            }
        });
        
    })
    // все tooltips кроме календарных дней
    initTooltip();
});