class Manager {
    constructor() {
        this.managerId = 1
        this.userInfo = null;
        this.year = new Date().getFullYear();

        this.init()
    }

    async init() {
        // Проверяем, есть ли данные в localStorage
        const storedUserInfo = localStorage.getItem('userInfo');

        if (storedUserInfo) {
            // Если данные есть, используем их
            this.userInfo = JSON.parse(storedUserInfo);
            console.log('Данные пользователя загружены из localStorage');
        } else {
            // Если данных нет, получаем их (например, через API)
            this.userInfo = users.find(data => data.id === this.managerId); // todo api
            if (this.userInfo) {
                // Сохраняем данные в localStorage
                localStorage.setItem('userInfo', JSON.stringify(this.userInfo));
                console.log('Данные пользователя сохранены в localStorage');
            }
        }

        const url = new URL(window.location.href);

        if (url.searchParams.get('year') !== null) {
            this.year = url.searchParams.get('year');
        }

        this.initYearButton();

        this.fillMonth(this.year).then(() => {
            this.initTooltip();

            if (this.userInfo) {
                // получаем список подчиненных сотрудников 
                const find = departments.find(data => data.id === this.userInfo.departament);

                if (find) {
                    this.fillUsers(find.users);

                    const vacationsAndColors = find.users
                        .map(id => users.find(user => user.id === id))
                        .filter(user => {
                            if (!user) return false;

                            const currentYearSchedule = user.schedule.find(s => s.year === this.year);
                            return currentYearSchedule?.data?.length > 0;
                        })
                        .map((user, index) => {
                            const currentYearSchedule = user.schedule.find(s => s.year === this.year);
                            const vacationData = currentYearSchedule?.data || [];

                            // Вычисляем общее количество дней отпуска
                            const totalVacationDays = vacationData.reduce((total, vacation) => {
                                const fromDate = new Date(vacation.from);
                                const toDate = new Date(vacation.to);

                                // Вычисляем разницу в днях (включая обе даты)
                                const timeDiff = toDate.getTime() - fromDate.getTime();
                                const dayDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1;

                                return total + dayDiff;
                            }, 0);

                            return {
                                id: user.id,
                                color: "#" + colors[index % colors.length],
                                currentYearSchedule: vacationData,
                                totalVacationDays: totalVacationDays,
                                status: currentYearSchedule.statusId,
                                name: user.fio,
                            };
                        });
                    this.fillSchedule(vacationsAndColors);
                    this.fillUsersInfo(vacationsAndColors);
                }
            }
        });

    }

    async fillMonth(currentYear = new Date().getFullYear()) {
        const mountsEl = document.querySelectorAll('[month]');
        this.holidaysData = await this.getHolidaysData(currentYear);
        // очищаем старые ячейки

        document.querySelectorAll('[day]').forEach(item => {
            item.remove()
        });
        mountsEl.forEach(item => {

            const monthNumber = Number(item.getAttribute('month'));
            const countDayMount = new Date(currentYear, monthNumber, 0).getDate();
            const startWeek = this.daysToWeekStart(currentYear, monthNumber);

            const fragment = document.createDocumentFragment();

            for (let i = 0; i < startWeek; i++) {
                const el = document.createElement('p');
                el.classList.add("w-6", "h-6");
                el.setAttribute('day', '');
                fragment.appendChild(el);
            }

            for (let i = 1; i <= countDayMount; i++) {

                const el = document.createElement('div');
                const dayEl = document.createElement('p');
                const dateDay = `${currentYear}-${monthNumber < 10 ? "0" + monthNumber : monthNumber}-${i < 10 ? "0" + i : i}`;

                el.setAttribute('day', dateDay)
                el.classList.add("w-6", "h-6", "border", "border-gray-200", "rounded-md", "flex", "items-center", "justify-center", "cursor-default");
                dayEl.textContent = i;
                dayEl.classList.add("font-Manrope", "font-normal", "text-sm", "cursor-default");


                const weekDay = new Date(dateDay).getDay();

                let holiday = undefined;

                if (this.holidaysData) {
                    holiday = this.holidaysData.find(data => data.date.includes(dateDay));
                }

                if (holiday || weekDay === 6 || weekDay === 0) {

                    if (holiday !== undefined) {
                        if (holiday.type === "holidays") {
                            dayEl.classList.add("text-red-400");
                            el.setAttribute("tooltipe", holiday.name)
                            el.setAttribute('holiday', '')
                        } else {
                            el.setAttribute("tooltipe", holiday.name + " (сокращенный день)")
                            dayEl.classList.add("text-red-200");
                        }
                    } else {
                        el.setAttribute("tooltipe", "Выходной")
                        dayEl.classList.add("text-red-400");
                    }

                } else {
                    dayEl.classList.add("text-black");
                }

                el.appendChild(dayEl);
                fragment.appendChild(el)
            }

            item.appendChild(fragment);

        })

    }

    fillUsers(data) {
        const usersBlock = document.querySelector('[data-users]');
        const template = usersBlock.querySelector('template');

        usersBlock.querySelectorAll('[data-usercard]').forEach(item => {
            item.remove()
        });

        for (let i = 0; i < data.length; i++) {
            const id = data[i];
            const user = users.find(data => data.id === id);
            if (user) {
                const templateItem = template.content.cloneNode(true);
                templateItem.querySelector('[field="fio"]').textContent = user.fio;
                templateItem.querySelector('[field="jobTitle"]').textContent = user.jobTitle;
                templateItem.querySelector('[field="photo"]').setAttribute('src', user.photo);
                templateItem.querySelector('[data-usercard]').setAttribute('data-usercard', user.id);
                usersBlock.append(templateItem);
            }
        }
    }

    fillSchedule(data) {
        // Создаем объект для хранения информации по каждому дню
        const dayMap = {};

        data.forEach(employee => {
            const color = employee.color;
            const employeeName = employee.fio || employee.name;

            employee.currentYearSchedule.forEach(schedule => {
                const startDate = new Date(schedule.from);
                const endDate = new Date(schedule.to);

                let currentDate = new Date(startDate);
                while (currentDate <= endDate) {
                    const dateString = currentDate.toISOString().split('T')[0];

                    if (!dayMap[dateString]) {
                        dayMap[dateString] = {
                            employeeDetails: [] // Объединяем всю информацию в одном массиве
                        };
                    }

                    // Проверяем, есть ли уже запись для этого сотрудника на эту дату
                    const existingEmployee = dayMap[dateString].employeeDetails.find(
                        detail => detail.employeeId === employee.id
                    );

                    if (!existingEmployee) {

                        // Добавляем полную информацию о сотруднике и его отпуске
                        dayMap[dateString].employeeDetails.push({
                            employeeId: employee.id,
                            employeeName: employeeName,
                            color: color,
                            vacationPeriod: {
                                from: schedule.from,
                                to: schedule.to,
                                periodId: schedule.id
                            }
                        });
                    }

                    currentDate.setDate(currentDate.getDate() + 1);
                }
            });
        });

        // Применяем цвета к ячейкам
        const calendarCells = document.querySelectorAll('[day]');
        calendarCells.forEach(cell => {
            const dateString = cell.getAttribute('day');

            if (dayMap[dateString]) {
                const dayInfo = dayMap[dateString];
                const employeeCount = dayInfo.employeeDetails.length;

                if (employeeCount === 1) {
                    // Один сотрудник - используем его цвет
                    cell.style.backgroundColor = dayInfo.employeeDetails[0].color;
                    cell.querySelector('p').style.color = '#ffffff';

                } else if (employeeCount === 2) {
                    // Два сотрудника - линейный градиент
                    const [color1, color2] = dayInfo.employeeDetails.map(detail => detail.color);
                    cell.style.background = `linear-gradient(to right, ${color1} 50%, ${color2} 50%)`;
                    cell.querySelector('p').style.color = '#ffffff';

                } else if (employeeCount === 3) {
                    // Три сотрудника - радиальный градиент
                    const [color1, color2, color3] = dayInfo.employeeDetails.map(detail => detail.color);

                    cell.style.background = `conic-gradient(from 0deg at 50% 50%, ${color1} 0% 33.33%, ${color2} 33.33% 66.66%, ${color3} 66.66% 100%)`;
                    cell.querySelector('p').style.color = '#ffffff';

                } else {
                    // Четыре и более сотрудников - красный цвет
                    cell.style.backgroundColor = '#ff0000';
                    cell.querySelector('p').style.color = '#ffffff';
                }


                let html = '';

                dayInfo.employeeDetails.forEach(detail => {

                    const form = new Date(detail.vacationPeriod.from).toLocaleDateString('ru-RU', {
                        day: 'numeric',
                        month: 'numeric'
                    });
                    const to = new Date(detail.vacationPeriod.to).toLocaleDateString('ru-RU', {
                        day: 'numeric',
                        month: 'numeric'
                    });
                    html += `
                        <div class="flex flex-col gap-1">
                            <div class="flex items-center gap-2">
                                <div class="w-4 h-4 rounded-full" style="background-color: ${detail.color};"></div>
                                <p class="text-xs">${detail.employeeName}</p>
                            </div>
                            <p class="pl-6 font-Manrope font-normal text-white text-xs">${form} - ${to}</p>
                        </div>
                    `;
                });
                // Добавляем подсказку с количеством сотрудников
                if (cell._tippy !== undefined) {
                    cell._tippy.setProps({
                        content: `<div class="flex flex-col gap-4">` + html + `</div>`,
                        allowHTML: true,
                    })
                } else {
                    tippy(cell, {
                        content: `<div class="flex flex-col gap-4">` + html + `</div>`,
                        animation: 'fade',
                        followCursor: true,
                        arrow: false,
                        allowHTML: true,
                    });
                }
            }
        });

    }
    fillUsersInfo(data) {
        data.forEach(user => {
            const userCard = document.querySelector(`[data-usercard="${user.id}"]`);
            const totalDays = user.totalVacationDays || 0;

            if (userCard) {
                const detailEl = userCard.querySelector('[field="detail"]');
                const countEl = detailEl.querySelector('[data-count]');
                const colorEl = userCard.querySelector('[data-color=""]');
                const periodsEl = userCard.querySelector('[date-periods]');

                const statusItem = status.find(item => item.id === user.status);
                if (countEl) {
                    countEl.textContent = totalDays + " дн";
                }
                if (colorEl) {
                    colorEl.style.backgroundColor = user.color;
                    colorEl.classList.remove('hidden');
                }
                if (statusItem) {
                    const statusEl = document.createElement('p');
                    statusEl.style.color = statusItem.color;
                    statusEl.classList.add('font-Manrope', 'text-end')
                    statusEl.textContent = statusItem.name;
                    detailEl.appendChild(statusEl);
                }

                if (periodsEl) {
                    user.currentYearSchedule.forEach(period => {
                        const periodEl = document.createElement('p');
                        periodEl.classList.add('font-Manrope', 'font-semibold', 'text-xs', 'text-black');
                        const form = new Date(period.from).toLocaleDateString('ru-RU', {
                            day: 'numeric',
                            month: 'numeric'
                        });
                        const to = new Date(period.to).toLocaleDateString('ru-RU', {
                            day: 'numeric',
                            month: 'numeric'
                        });
                        periodEl.textContent = `${form} - ${to}`;
                        periodsEl.appendChild(periodEl);
                    });
                }
            }
        })
    }
    initTooltip() {
        const tooltips = document.querySelectorAll('[tooltipe]');

        tooltips.forEach(el => {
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
                if (this.userInfo) {
                    // получаем список подчиненных сотрудников 
                    const find = departments.find(data => data.id === this.userInfo.departament);

                    if (find) {
                        this.fillUsers(find.users);

                        const vacationsAndColors = find.users
                            .map(id => users.find(user => user.id === id))
                            .filter(user => {
                                if (!user) return false;

                                const currentYearSchedule = user.schedule.find(s => s.year === this.year);
                                return currentYearSchedule?.data?.length > 0;
                            })
                            .map((user, index) => {
                                const currentYearSchedule = user.schedule.find(s => s.year === this.year);
                                const vacationData = currentYearSchedule?.data || [];

                                // Вычисляем общее количество дней отпуска
                                const totalVacationDays = vacationData.reduce((total, vacation) => {
                                    const fromDate = new Date(vacation.from);
                                    const toDate = new Date(vacation.to);

                                    // Вычисляем разницу в днях (включая обе даты)
                                    const timeDiff = toDate.getTime() - fromDate.getTime();
                                    const dayDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1;

                                    return total + dayDiff;
                                }, 0);

                                return {
                                    id: user.id,
                                    color: "#" + colors[index % colors.length],
                                    currentYearSchedule: vacationData,
                                    totalVacationDays: totalVacationDays,
                                    status: currentYearSchedule.statusId,
                                    name: user.fio,
                                };
                            });
                        this.fillSchedule(vacationsAndColors);
                        this.fillUsersInfo(vacationsAndColors);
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
}


document.addEventListener('DOMContentLoaded', function () {
    new Manager();
});