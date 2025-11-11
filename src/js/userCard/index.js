class userCardManager{
    constructor(){
        this.userId = 1
        this.userInfo = null;
        this.year = new Date().getFullYear();
        this.countDistributedDay = 0;
        this.dialog = document.querySelector('dialog[typeForm="info"]');
        this.distributionMode = true;
    }

    async init(){
        // Проверяем, есть ли данные в localStorage
        const storedUserInfo = localStorage.getItem('userInfo');
        this.status = await this.getStatus();
        const distributionModeEl = document.querySelector('[btn="distributionMode"]');
        if (storedUserInfo) {
            // Если данные есть, используем их
            this.userInfo = JSON.parse(storedUserInfo);
            console.log('Данные пользователя загружены из localStorage');
        } else {
            // Если данных нет, получаем их (например, через API)
            this.userInfo = users.find(data => data.id === this.userId); // todo api
            if (this.userInfo) {
                // Сохраняем данные в localStorage
                localStorage.setItem('userInfo', JSON.stringify(this.userInfo));
                console.log('Данные пользователя сохранены в localStorage');
            }
        }

        const url = new URL(window.location.href);

        if(url.searchParams.get('year') !== null) {
            this.year = url.searchParams.get('year');
        }

        this.initYearButton();

        this.fillMonth(this.year).then(() =>{
            this.initTooltip();
            if(this.userInfo.schedule !== null){
                const currentSchedule = this.userInfo.schedule.find(item => item.year === this.year);
                if(currentSchedule !== undefined){
                    this.fillReservation(currentSchedule);
                    this.fillHistory(currentSchedule);
                    this.fillBalance(currentSchedule);
                }

                // если не нашел график или если график вернули с доработкой
                if(currentSchedule === undefined || currentSchedule.statusId === 4){
                        this.DatePicker = new DatePicker(this);
                        this.DatePicker.initEditingMode();
                }
            }
        });
        
        if(this.userInfo !== undefined){
            this.fillUserCard(this.userInfo);
            const currentSchedule = this.userInfo.schedule.find(item => item.year === this.year);
            if(currentSchedule !== undefined){
                const approve = document.querySelector('[approve]');
                if(currentSchedule.statusId === 1 || currentSchedule.statusId === 4){

                    approve.classList.remove('hidden');
                    
                    approve.addEventListener('click', () => {
                        if(this.isChackFillDaysSchedule(currentSchedule)){
                            this.sendToApprove();
                            approve.classList.add('hidden');
                        }else{
                            this.ShowModal({
                                text: "Один отпуск должен составлять не менее 14 календарных дней (п.2 правил)",
                            })
                        }
                    });
                }
            }
        }
    

        const closeDialog = document.querySelector('[dialogClose]');

        closeDialog.addEventListener('click', () => {this.dialog.close()});

        // change mode distribution
        distributionModeEl.addEventListener('change', (e) => {
            this.distributionMode = e.currentTarget.checked;
            console.log(this.distributionMode)
        });
    }

    async getStatus(){
        const response = await fetch('/status');
        
    }

    async fillMonth(currentYear = new Date().getFullYear()){
        const mountsEl = document.querySelectorAll('[month]');
        this.holidaysData = await this.getHolidaysData(currentYear);
        // очищаем старые ячейки
    
        document.querySelectorAll('[day]').forEach(item => {item.remove()});
        mountsEl.forEach(item => {
    
            const monthNumber = Number(item.getAttribute('month'));
            const countDayMount = new Date(currentYear, monthNumber, 0).getDate();
            const startWeek = this.daysToWeekStart(currentYear, monthNumber);
            
            const fragment = document.createDocumentFragment();
        
            for(let i = 0; i < startWeek; i++){
                const el = document.createElement('p');
                el.classList.add("w-6", "h-6");
                el.setAttribute('day', '');
                fragment.appendChild(el);
            }
    
            for(let i = 1; i <= countDayMount; i++){
    
                const el = document.createElement('div');
                const dayEl = document.createElement('p');
                const dateDay = `${currentYear}-${monthNumber < 10 ? "0" + monthNumber : monthNumber}-${i < 10 ? "0" + i : i}`;
        
                el.setAttribute('day', dateDay)
                el.classList.add("w-6", "h-6", "border", "border-gray-200", "rounded-md", "flex", "items-center", "justify-center");
                dayEl.textContent = i;
                dayEl.classList.add("font-Manrope", "font-normal", "text-sm", "cursor-default");
                
                
                const weekDay = new Date(dateDay).getDay();
    
                let holiday = undefined;
                
                if(this.holidaysData){
                    holiday = this.holidaysData.find(data => data.date.includes(dateDay));
                }
                
                if(holiday || weekDay === 6 || weekDay === 0){
        
                    if(holiday !== undefined){
                        if(holiday.type === "holidays"){
                            dayEl.classList.add("text-red-400");
                            el.setAttribute("tooltipe", holiday.name)
                            el.setAttribute('holiday', '')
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
        
            item.appendChild(fragment);
    
        })
    
    }

    fillUserCard(){
        if(this.userInfo !== undefined){
            const userCardEl = document.querySelector('[usercard]');
    
            const userAvatar = userCardEl.querySelector('[field="photo"]');
            const userName = userCardEl.querySelector('[field="fio"]');
            const userLink = userCardEl.querySelector('[field="link"]');
            const userjobTitle = userCardEl.querySelector('[field="jobTitle"]');
            const balanceDaysLastYear = document.querySelector('[field="balanceDaysLastYear"]');
            const balanceCurrentYear = document.querySelector('[field="balanceCurrentYear"]');
            const balanceTotal = document.querySelector('[field="balanceTotal"]');
            const linkGeneralSchedule = document.querySelector('[linkGeneralSchedule]');
            if(userAvatar !== null) userAvatar.src = this.userInfo.photo;
            if(userName !== null) userName.textContent = this.userInfo.fio;
            if(userLink !== null) userLink.href= "/userCard/" + this.userInfo.id;
            if(userjobTitle !== null) userjobTitle.textContent = this.userInfo.jobTitle;
            if(balanceDaysLastYear !== null) balanceDaysLastYear.textContent = this.userInfo.balanceDaysLastYear;
            if(balanceCurrentYear !== null) balanceCurrentYear.textContent = this.userInfo.balanceCurrentYear;
            if(balanceTotal !== null) balanceTotal.textContent = this.userInfo.balanceCurrentYear + this.userInfo.balanceDaysLastYear;
            if(linkGeneralSchedule !== null) linkGeneralSchedule.setAttribute('href', '/index.html?departamentId=' + this.userInfo.departament);
            
            // --- заполняем сотрудника ---
        }
    }

    fillReservation(currentSchedule){
        const reservation = document.querySelector('[reservationList]');
        const template = reservation.querySelector('[itemsTemplate]');
    
        // очищаем старую историю 
        const reservationCards = reservation.querySelectorAll('[reservationCard]');
        
        if(reservationCards.length > 0){
            reservationCards.forEach(card => card.remove());
        }
    
        if(!template) return;
    

        //this.countDistributedDay = 0;
        
        currentSchedule.data.forEach(item => {
            // Клонируем шаблон и добавляем в body
            const templateItem = template.content.cloneNode(true);
            let dateString = "";
            const card = templateItem.querySelector('[reservationCard]');
            if(item.from !== null){
                const date = new Date(item.from).toLocaleDateString('ru-RU');
                dateString = date.toString();
            }
    
            if(item.to !== null){
                const date = new Date(item.to).toLocaleDateString('ru-RU');
                dateString += " - " + date.toString();
            }
            //this.countDistributedDay += this.getDaysBetweenDates(item.from, item.to);
            card.setAttribute("id", item.id);
            templateItem.querySelector('[field="date"]').textContent = dateString + " (" + item.selectDay + ")" ;
            
            if(currentSchedule.statusId === 4){
                
                const removeBtn = document.createElement('div');
                removeBtn.innerHTML =  `
                    <svg removeReservation width="24" height="24" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg", class="fill-red-500 cursor-pointer">
                        <path d="M20.7075 12.7075L17.4138 16L20.7075 19.2925C20.8004 19.3854 20.8741 19.4957 20.9244 19.6171C20.9747 19.7385 21.0006 19.8686 21.0006 20C21.0006 20.1314 20.9747 20.2615 20.9244 20.3829C20.8741 20.5043 20.8004 20.6146 20.7075 20.7075C20.6146 20.8004 20.5043 20.8741 20.3829 20.9244C20.2615 20.9747 20.1314 21.0006 20 21.0006C19.8686 21.0006 19.7385 20.9747 19.6171 20.9244C19.4957 20.8741 19.3854 20.8004 19.2925 20.7075L16 17.4137L12.7075 20.7075C12.6146 20.8004 12.5043 20.8741 12.3829 20.9244C12.2615 20.9747 12.1314 21.0006 12 21.0006C11.8686 21.0006 11.7385 20.9747 11.6171 20.9244C11.4957 20.8741 11.3854 20.8004 11.2925 20.7075C11.1996 20.6146 11.1259 20.5043 11.0756 20.3829C11.0253 20.2615 10.9994 20.1314 10.9994 20C10.9994 19.8686 11.0253 19.7385 11.0756 19.6171C11.1259 19.4957 11.1996 19.3854 11.2925 19.2925L14.5863 16L11.2925 12.7075C11.1049 12.5199 10.9994 12.2654 10.9994 12C10.9994 11.7346 11.1049 11.4801 11.2925 11.2925C11.4801 11.1049 11.7346 10.9994 12 10.9994C12.2654 10.9994 12.5199 11.1049 12.7075 11.2925L16 14.5863L19.2925 11.2925C19.3854 11.1996 19.4957 11.1259 19.6171 11.0756C19.7385 11.0253 19.8686 10.9994 20 10.9994C20.1314 10.9994 20.2615 11.0253 20.3829 11.0756C20.5043 11.1259 20.6146 11.1996 20.7075 11.2925C20.8004 11.3854 20.8741 11.4957 20.9244 11.6171C20.9747 11.7385 21.0006 11.8686 21.0006 12C21.0006 12.1314 20.9747 12.2615 20.9244 12.3829C20.8741 12.5043 20.8004 12.6146 20.7075 12.7075ZM29 16C29 18.5712 28.2376 21.0846 26.8091 23.2224C25.3807 25.3603 23.3503 27.0265 20.9749 28.0104C18.5995 28.9944 15.9856 29.2518 13.4638 28.7502C10.9421 28.2486 8.6257 27.0105 6.80762 25.1924C4.98953 23.3743 3.75141 21.0579 3.2498 18.5362C2.74819 16.0144 3.00563 13.4006 3.98957 11.0251C4.97351 8.64968 6.63975 6.61935 8.77759 5.1909C10.9154 3.76244 13.4288 3 16 3C19.4467 3.00364 22.7512 4.37445 25.1884 6.81163C27.6256 9.24882 28.9964 12.5533 29 16ZM27 16C27 13.8244 26.3549 11.6977 25.1462 9.88873C23.9375 8.07979 22.2195 6.66989 20.2095 5.83733C18.1995 5.00476 15.9878 4.78692 13.854 5.21136C11.7202 5.6358 9.76021 6.68345 8.22183 8.22183C6.68345 9.7602 5.63581 11.7202 5.21137 13.854C4.78693 15.9878 5.00477 18.1995 5.83733 20.2095C6.66989 22.2195 8.07979 23.9375 9.88873 25.1462C11.6977 26.3549 13.8244 27 16 27C18.9164 26.9967 21.7123 25.8367 23.7745 23.7745C25.8367 21.7123 26.9967 18.9164 27 16Z" fill="" />
                    </svg>
                    `
                removeBtn.addEventListener('click', (e) => {
                    const id = Number(e.currentTarget.parentElement.getAttribute('id'));
                    e.currentTarget.parentElement.remove();
                    this.removeReservation(currentSchedule, id)
                });
                card.append(removeBtn);
                
            }
    
            reservation.append(templateItem);
    
            // --- заполняем календарь ---
            const dateFrom = new Date(item.from);
            const dateTo = new Date(item.to);
            let currentDate = new Date(dateFrom);
    
            while (currentDate <= dateTo) {
    
                const dateEl = document.querySelector('[day="'+ currentDate.toISOString().slice(0, 10) +'"]');
                if(dateEl !== null) {
                    dateEl.classList.add('bg-green-400');
                    dateEl.setAttribute('reservation', '');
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
            // --- заполняем календарь ---
    
        });
        this.uploadBalance();
    }

    fillHistory(currentSchedule){
        const history = document.querySelector('[history]');
        const template = history.querySelector('[itemsTemplate]');
    
        // очищаем старую историю 
        const historyCards = history.querySelectorAll('[historycard]');
        
        if(historyCards.length > 0){
            historyCards.forEach(card => card.remove());
        }
    
        if(!template) return;

        currentSchedule.history.forEach((item, index) => {
            // Клонируем шаблон и добавляем в body
            const templateItem = template.content.cloneNode(true);

            const status = this.status.find(el => el.id === item.statusId);
            let dateString = new Date(item.create).toLocaleDateString('ru-RU');
            if(status !== undefined){
                const statusEl = templateItem.querySelector('[field="status"]');
                statusEl.textContent = status.name;
                statusEl.style.backgroundColor = status.color;

                if(index === 0){
                    statusEl.classList.add('h-10', 'flex', 'items-center', 'px-4', 'text-base');
                    statusEl.classList.remove('text-sm');
                }
            }

            if(item.statusId === 4){
                const commentBlock = templateItem.querySelector('[comment]');
                commentBlock.querySelector('[field="comment"]').textContent = item.comment;
                commentBlock.classList.remove('hidden');
                commentBlock.classList.add('flex');
                
            }

            templateItem.querySelector('[field="date"]').textContent = dateString;
            
            history.append(templateItem);
            
        });
    }

    fillBalance(currentSchedule){
        const distributedTotalEl = document.querySelector('[field="distributedTotal"]');
        const notDistributedTotalEl = document.querySelector('[field="notDistributedTotal"]');

        const distributedBalanceLastYearEl = document.querySelector('[field="distributedBalanceLastYear"]');
        const distributedBalanceCurrentYearEl = document.querySelector('[field="distributedBalanceCurrentYear"]');

        const notDistributedBalanceLastYearEl = document.querySelector('[field="notDistributedBalanceLastYear"]');
        const notDistributedBalanceCurrentYearEl = document.querySelector('[field="notDistributedBalanceCurrentYear"]');
    
        // Проверка на существование элементов DOM
        if (!distributedBalanceLastYearEl || !distributedBalanceCurrentYearEl || 
            !notDistributedBalanceLastYearEl || !notDistributedBalanceCurrentYearEl || 
            !distributedTotalEl || !notDistributedTotalEl) {
            console.error("Один или несколько элементов не найдены!");
            return;
        }

        let balanceCurrentYear = 0;
        let balanceLastYear = 0;

        currentSchedule.data.forEach(item =>{
            if(item.mode === "currentYear"){
                balanceCurrentYear += item.selectDay;
            }else if(item.mode === "lastYear"){
                balanceLastYear += item.selectDay;
            }
        });

        distributedTotalEl.textContent = balanceCurrentYear + balanceLastYear;
        distributedBalanceLastYearEl.textContent = balanceLastYear;
        distributedBalanceCurrentYearEl.textContent = balanceCurrentYear;

        notDistributedBalanceLastYearEl.textContent = this.userInfo.balanceDaysLastYear - balanceLastYear;
        notDistributedBalanceCurrentYearEl.textContent = this.userInfo.balanceCurrentYear - balanceCurrentYear;
        notDistributedTotalEl.textContent = (this.userInfo.balanceDaysLastYear - balanceLastYear) + (this.userInfo.balanceCurrentYear - balanceCurrentYear);

    }

    initTooltip(){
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
    
    async getHolidaysData(year) {
        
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
            console.log("Ошибка при получении данных:", error);
        }
    }

    daysToWeekStart(year, month) {
        // 1. Создаём дату: 1-е число указанного месяца и года
        const firstDay = new Date(year, (month - 1), 1); 
    
        // 2. Получаем день недели (0=воскресенье, 1=понедельник...6=суббота)
        const dayOfWeek = firstDay.getDay(); 
    
        // 3. Конвертируем в формат: понедельник = 0, воскресенье = 6
        return (dayOfWeek + 6) % 7; 
    }

    initYearButton() {
        const container = document.querySelector('[calendarHeader]');
        const title = container.querySelector('[titleHeader]');
        const prev = container.querySelector('[btn-year="prev"]');
        const next = container.querySelector('[btn-year="next"]');
        const prevTitle = prev.querySelector('[title]');
        const nextTitle = next.querySelector('[title]');
    
        // Устанавливаем начальные значения
        title.textContent = `${this.year}`;
        if (prevTitle !== null) prevTitle.textContent = `${this.year - 1}`;
        if (nextTitle !== null) nextTitle.textContent = `${this.year + 1}`;
    
        // Удаляем старые обработчики событий (если они есть)
        prev.replaceWith(prev.cloneNode(true));
        next.replaceWith(next.cloneNode(true));
    
        // Обновляем ссылки на кнопки после клонирования
        const newPrev = container.querySelector('[btn-year="prev"]');
        const newNext = container.querySelector('[btn-year="next"]');
    
        // Функция для обработки клика
        const handleYearChange = (e, isNext) => {
            this.year = Number(e.currentTarget.querySelector('[title]').textContent);
            this.fillMonth(this.year).then(() => {
                this.initTooltip();
                const userInfo = JSON.parse(localStorage.getItem('userInfo'));
                if (userInfo?.schedule !== null) {
    
                    const currentSchedule = userInfo.schedule.find(item => item.year === this.year);
                    if(currentSchedule !== undefined){
                        this.fillReservation(currentSchedule);
                        this.fillHistory(currentSchedule);
                        //this.fillBalance(currentSchedule);
                    }else{
                        // очищаем старую историю 
                        const reservationCards = document.querySelectorAll('[reservationCard]');
                        
                        if(reservationCards.length > 0){
                            reservationCards.forEach(card => card.remove());
                        }
                        // очищаем старую историю 
                        const historyCards = document.querySelectorAll('[historycard]');
                        
                        if(historyCards.length > 0){
                            historyCards.forEach(card => card.remove());
                        }
                        //this.countDistributedDay = 0;
                        this.uploadBalance();
                    }
                }
            });
    
            // Обновляем год на кнопках
            if (isNext) {
                e.currentTarget.querySelector('[title]').textContent = `${this.year + 1}`;
                newPrev.querySelector('[title]').textContent = `${this.year - 1}`;
            } else {
                e.currentTarget.querySelector('[title]').textContent = `${this.year - 1}`;
                newNext.querySelector('[title]').textContent = `${this.year + 1}`;
            }
    
            // Обновляем заголовок
            title.textContent = `${this.year}`;
        };
    
        // Навешиваем новые обработчики
        newPrev.addEventListener('click', (e) => handleYearChange(e, false));
        newNext.addEventListener('click', (e) => handleYearChange(e, true));
    
    }

    removeReservation(reservationCard, id){
    
        const index = reservationCard.data.findIndex(item => item.id === id);
        const data = reservationCard.data[index];

        const dateFrom = new Date(data.from);
        const dateTo = new Date(data.to);
        let currentDate = new Date(dateFrom);

        while (currentDate <= dateTo) {
            const dateEl = document.querySelector('[day="'+ currentDate.toISOString().slice(0, 10) +'"]');
            if(dateEl !== null) {
                const weekDay = currentDate.getDay();
                dateEl.classList.remove('bg-green-400');
                dateEl.removeAttribute('reservation')
                dateEl.querySelector('p').classList.remove('text-white');
                if(weekDay === 6 || weekDay === 0){
                    
                    dateEl.querySelector('p').classList.add('text-red-400');
                    if(dateEl._tippy !== undefined){
                        dateEl._tippy.setProps({
                            content: "Выходной"
                        })
                    }
                }else{
                    const holiday = this.holidaysData.find(data => data.date.includes(currentDate.toISOString().slice(0, 10)));
                    if(holiday !== undefined){
                        if(holiday.type === "holidays"){
                            if(!dateEl.querySelector('p').classList.contains("text-red-400")){
                                dateEl.querySelector('p').classList.add("text-red-400");
                            }
                            //dateEl.setAttribute("tooltipe", holiday.name)
                            dateEl.setAttribute('holiday', '')
                            dateEl._tippy.setProps({
                                content: holiday.name
                            })
                        }else{
                            //dateEl.setAttribute("tooltipe", holiday.name + " (сокращенный день)")
                            if(!dateEl.querySelector('p').classList.contains("text-red-200")){
                                dateEl.querySelector('p').classList.add("text-red-200");
                            }
                            dateEl._tippy.setProps({
                                content: holiday.name + " (сокращенный день)"
                            })
                        }
                    }else if(dateEl._tippy !== undefined){
                        dateEl.querySelector('p').classList.add('text-black');
                        dateEl._tippy.destroy();
                    }
                }
            }

            currentDate.setDate(currentDate.getDate() + 1); // Переход к следующему дню
            
        }

        // to remove obj from array
        reservationCard.data.splice(index, 1);

        this.uploadBalance();
        // Сохраняем в localStorage
        localStorage.setItem('userInfo', JSON.stringify(this.userInfo));

        this.DatePicker.startDate = null;
        this.DatePicker.endDate = null;
        this.DatePicker.isSelecting = false;
        // init Editor mode
        this.DatePicker.initEditingMode(dateFrom, dateTo);
    }

    getStatus(){
        return new Promise (resolve => {
            setTimeout(() => {
                resolve(status);
            }, 1000);
            
        })
    }

    getDaysBetweenDates(date1, date2) {
        // Преобразуем строки в объекты Date
        const d1 = new Date(date1 + "T00:00:00Z");
        const d2 = new Date(date2 + "T00:00:00Z");
      
        // Вычисляем разницу в миллисекундах
        const timeDifference = Math.abs(d2 - d1);
      
        // Преобразуем разницу в дни (1 день = 24 * 60 * 60 * 1000 миллисекунд)
        const daysDifference = Math.ceil(timeDifference / (1000 * 60 * 60 * 24));
      
        return daysDifference + 1;
    }

    uploadBalance(){

        let distributedBalanceEl, notDistributedBalanceEl, countDistributedDay, balance;

        if(this.distributionMode === true){
            
            distributedBalanceEl = document.querySelector('[field="distributedBalanceCurrentYear"]');
            notDistributedBalanceEl = document.querySelector('[field="notDistributedBalanceCurrentYear"]');
            countDistributedDay = document.querySelectorAll('[day][reservation="currentYear"]:not([holiday])').length;
            balance = this.userInfo.balanceCurrentYear;
        }else{
            distributedBalanceEl = document.querySelector('[field="distributedBalanceLastYear"]');
            notDistributedBalanceEl = document.querySelector('[field="notDistributedBalanceLastYear"]');
            countDistributedDay = document.querySelectorAll('[day][reservation="lastYear"]:not([holiday])').length;
            balance = this.userInfo.balanceDaysLastYear;
        }

        const distributedTotalEl = document.querySelector('[field="distributedTotal"]');
        const notDistributedTotalEl = document.querySelector('[field="notDistributedTotal"]');

        // Проверка на существование элементов DOM
        if (!distributedBalanceEl || !notDistributedBalanceEl 
            || !distributedTotalEl || !notDistributedTotalEl) {
            console.error("Один или несколько элементов не найдены!");
            return;
        }

        if(balance !== 0){
            const remainingDaysLastYear = balance - countDistributedDay;

            if (remainingDaysLastYear < 0) {
                // Если распределили все дни
                distributedBalanceEl.textContent = balance;
                countDistributedDay = Math.abs(remainingDaysLastYear); // Обновляем счетчик
                notDistributedBalanceEl.textContent = 0; // Все дни распределены
            }else{
                // Если остались нераспределенные дни
                distributedBalanceEl.textContent = countDistributedDay;
                notDistributedBalanceEl.textContent = remainingDaysLastYear;
                countDistributedDay = 0; // Все дни распределены
            }

        }else{
            distributedBalanceEl.textContent = 0;
            notDistributedBalanceEl.textContent = 0;
        }


        distributedTotalEl.textContent = Number(document.querySelector('[field="distributedBalanceLastYear"]').textContent) + Number(document.querySelector('[field="distributedBalanceCurrentYear"]').textContent);
        notDistributedTotalEl.textContent = Number(document.querySelector('[field="notDistributedBalanceLastYear"]').textContent) + Number(document.querySelector('[field="notDistributedBalanceCurrentYear"]').textContent);

    }

    ShowModal(info){
        const dialogBody = this.dialog.querySelector('[dialogBody]');
        const text = dialogBody.querySelector('p');

        if(text){
            text.textContent = info.text;
        }
        this.dialog.show();
    }

    addReservation(dateFrom, dateTo, countReservation){
        let currentSchedule = this.userInfo.schedule.find(item => item.year === this.year);

        if(!currentSchedule){
            this.userInfo.schedule.push({
                year: this.year,
                statusId: 1,
                data: [
                    {
                        id: 1,
                        from: dateFrom.toISOString().slice(0, 10),
                        to: dateTo.toISOString().slice(0, 10),
                        selectDay: countReservation,
                        mode: this.distributionMode === true ? "currentYear" : "lastYear",
                    }
                ],
                history: [
                    {
                        statusId: 1,
                        comment: "",
                        create: new Date().toISOString().slice(0, 10),
                    },
                ]
            })

            currentSchedule = this.userInfo.schedule.find(item => item.year === this.year);
        }else{
            currentSchedule.data.push({
                id: currentSchedule.data.length + 1,
                from: dateFrom.toISOString().slice(0, 10),
                to: dateTo.toISOString().slice(0, 10),
                mode: this.distributionMode === true ? "currentYear" : "lastYear",
                selectDay: countReservation,
            });
            if(currentSchedule.history.length === 0){
                currentSchedule.history.push({
                    statusId: 1,
                    comment: "",
                    create: new Date().toISOString().slice(0, 10),
                });
                
            }
        }

        // Сохраняем в localStorage
        localStorage.setItem('userInfo', JSON.stringify(this.userInfo));


        // отображаем в истории
        this.fillReservation(currentSchedule);
        this.fillHistory(currentSchedule);
    }

    sendToApprove(){
        const currentSchedule = this.userInfo.schedule.find(item => item.year === this.year);
        
        if(currentSchedule){
            currentSchedule.statusId = 2;
            currentSchedule.history.push({
                statusId: 2,
                comment: "",
                create: new Date().toISOString().slice(0, 10),
            });

            // Сохраняем в localStorage
            localStorage.setItem('userInfo', JSON.stringify(this.userInfo));
            
            
            document.querySelectorAll('[removeReservation]').forEach(item => item.remove());
            
            this.fillHistory(currentSchedule);
        }else{
            this.ShowModal({
                text: 'Невозможно отправить график на согласование!',
            });
        }
    }

    isChackFillDaysSchedule(currentSchedule){
        let isAccess = false;
        
        for (const item of currentSchedule.data) {
            if(item.selectDay >= 14){
                isAccess = true;
                break;
            }
        }

        return isAccess;
    }
}

class DatePicker {
    constructor(userCardManager) {
        this.startDate = null;
        this.endDate = null;
        this.isSelecting = false;
        this.listEventClick = []; // Массив для хранения ссылок на обработчики клика
        this.listEventHover = []; // Массив для хранения ссылок на обработчики наведения
        this.userCardManager = userCardManager;
    }

    initEditingMode(dateFrom = new Date(), dateTo = new Date(dateFrom.getFullYear(), 11, 31)) {
        const currentDate = dateFrom;
        const endOfYear = dateTo;
        while (currentDate <= endOfYear) {
            const dateEl = document.querySelector('[day="' + currentDate.toISOString().slice(0, 10) + '"]');
            if (dateEl !== null) {
                const reservation = dateEl.getAttribute('reservation');
                if(reservation === null){
                    dateEl.classList.add('cursor-pointer');
                    dateEl.querySelector('p').classList.remove('cursor-default');
                    dateEl.querySelector('p').classList.remove('cursor-pointer');

                    const eventClick = () => this.handleDateClick(dateEl);
                    const eventHover = () => this.handleDateHover(dateEl);

                    this.listEventClick.push({ element: dateEl, handler: eventClick });
                    this.listEventHover.push({ element: dateEl, handler: eventHover });

                    dateEl.addEventListener('click', eventClick);
                    dateEl.addEventListener('mouseover', eventHover);
                }
            }
            // Переход к следующему дню
            currentDate.setDate(currentDate.getDate() + 1);
        }
    }

    handleDateClick(dateEl){
        const date = new Date(dateEl.getAttribute('day'));
        if (!this.isSelecting) {
            // Начало выбора промежутка
            this.startDate = date;
            this.isSelecting = true;
            dateEl.classList.add('bg-green-400');
            dateEl.setAttribute('reservation', this.userCardManager.distributionMode === true ? "currentYear" : "lastYear")
            dateEl.setAttribute('seleted', 'true');
        } else {
            // Завершение выбора промежутка
            this.endDate = date;
            this.isSelecting = false;
            this.highlightRange();
            this.printSelectedRange();
        }
    }

    handleDateHover(dateEl) {
        if (this.isSelecting) {
            const date = new Date(dateEl.getAttribute('day'));
            this.clearHighlights();
            this.highlightRange(this.startDate, date);
            this.userCardManager.uploadBalance();
        }
    }

    highlightRange(start = this.startDate, end = this.endDate) {
        const currentDate = new Date(start);
        while (currentDate <= end) {
            const dateEl = document.querySelector('[day="' + currentDate.toISOString().slice(0, 10) + '"]');
            if (dateEl !== null) {
                dateEl.classList.add('bg-green-400');
                dateEl.setAttribute('hovered', 'true');
                dateEl.setAttribute('reservation', this.userCardManager.distributionMode === true ? "currentYear" : "lastYear");
                dateEl.querySelector('p').classList.remove('text-black', 'text-red-400', 'text-red-200');
                dateEl.querySelector('p').classList.add('text-white');
            }
            currentDate.setDate(currentDate.getDate() + 1);
        }
    }

    clearHighlights() {
        const highlightedElements = document.querySelectorAll('[hovered="true"]');
        highlightedElements.forEach(el => {
            el.querySelector('p').classList.remove('text-white');
            el.classList.remove('bg-green-400');
            el.removeAttribute('reservation');
            el.removeAttribute('hovered');
            if(el._tippy !== undefined){
                if(el._tippy.props.content.includes('сокращенный день')){
                    el.querySelector('p').classList.add('text-red-200');
                }else{
                    el.querySelector('p').classList.add('text-red-400');
                }
            }else{
                el.querySelector('p').classList.add('text-black');
            }
        });
    }

    printSelectedRange() {
        if (this.startDate && this.endDate) {
            const selectFrom = new Date(this.startDate);
            const selectTo = new Date(this.endDate);
            const countTitle = this.userCardManager.userInfo.balanceCurrentYear + this.userCardManager.userInfo.balanceDaysLastYear;
            const countReservation = document.querySelectorAll('[day][reservation]:not([holiday])').length;
            let isError = false;
            const currentDate = this.startDate;
            const ReservationInfo = {
                coundDay: 0,
            };
            const selectWeekDays = [];
            while (currentDate <= this.endDate) {
                const dateEl = document.querySelector('[day="' + currentDate.toISOString().slice(0, 10) + '"]');

                if(dateEl.getAttribute('holiday') === null){
                    ReservationInfo.coundDay++;
                }
                selectWeekDays.push(currentDate.getDay())
                currentDate.setDate(currentDate.getDate() + 1);
            }

            const modalInfo = {
                text: "",
            }

            // if(ReservationInfo.coundDay < 14){
            //     modalInfo.text = `Один отпуск должен составлять не менее 14 календарных дней (п.2 правил)`;
            //     isError = true;
            // }else 

            if(countReservation > countTitle){
                modalInfo.text = `Превышено количество дней для распределения`;
                isError = true;
            }else if(!selectWeekDays.includes(0) && !selectWeekDays.includes(6)){
                modalInfo.text = `Выходные дни не учтены`;
                isError = true;
            }


            if(isError){
                this.clearHighlights();
                this.userCardManager.uploadBalance();
                this.userCardManager.ShowModal(modalInfo)
            }else{
                // fix hovered
                const hoveredElements = document.querySelectorAll('[hovered="true"]');

                hoveredElements.forEach(el => {
                    el.removeAttribute('hovered');
                    el.classList.remove('cursor-pointer');
                    el.querySelector('p').classList.add('cursor-default');

                    // Удаление событий клика и наведения
                    this.listEventClick.forEach(event => {
                        if(event.element === el){
                            event.element.removeEventListener('click', event.handler);
                        }
                    });
                    this.listEventHover.forEach(event => {
                        if(event.element === el){
                            event.element.removeEventListener('mouseover', event.handler);
                        }
                    });

                    //document.removeEventListener('click', this.handleDateClick(this, el));
                    //document.removeEventListener('mouseover', this.handleDateHover(this, el));
                });

                this.startDate = null;
                this.endDate = null;

                this.userCardManager.addReservation(selectFrom, selectTo, ReservationInfo.coundDay);
            }
        }
    }
}


document.addEventListener('DOMContentLoaded', function(){
    const url = new URL(window.location.href);
    let currentUser = 1;
    
    const dialogManager = new DialogManager(currentUser);
    dialogManager.initDialog();

    if(url.searchParams.get('Id') !== null){
        currentUser = url.searchParams.get('Id');
    }

    if(url.searchParams.get('approve') !== null) {
        // TODO: отображать если текущий сотрудник является руковобителем и у него есть сотрудники которым необходимо согласовать график
        const currentManagerId = 1;
        const managerDepartment = departments.find(department => department.manager === currentManagerId);

        if(managerDepartment !== undefined){
            const btn = document.querySelector('[approveModal]');
            btn.classList.remove('hidden');

            btn.addEventListener('click', () => {
                dialogManager.dialog["approve"]();
            });

        }
    }

    const userCard = new userCardManager();
    userCard.init();
});