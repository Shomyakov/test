class DialogManager {

    constructor(userId) {
        this.dialogs = document.querySelectorAll('dialog');
        this.btnDialogs = document.querySelectorAll('[callDialog]');
        this.currentUserId = userId;
    }
    
    fillDialog = {
        // UserCard(dialog){
        //     const template = dialog.querySelector('[itemsTemplate]');
        //     const list = dialog.querySelector('[list]');
        //     const currentUser = users.find(user => user.id === this.currentUserId);
    
        //     if(!template || currentUser === undefined) return;
            
        //     // fill userCard
        //     dialog.querySelector('[field="photo"]').src = currentUser.photo;
        //     dialog.querySelector('[field="fio"]').textContent = currentUser.fio;
        //     dialog.querySelector('[field="balanceDaysLastYear"]').textContent = currentUser.balanceDaysLastYear;
        //     dialog.querySelector('[field="balanceCurrentYear"]').textContent = currentUser.balanceCurrentYear;
        //     dialog.querySelector('[field="link"]').href = "/userCard/" + currentUser.id;
    
        //     // fill user schedule
    
        //     if(!currentUser || currentUser.schedule.length === 0) return;
    
        //     currentUser.schedule.forEach(item => {
        //         // Клонируем шаблон и добавляем в body
        //         const templateItem = template.content.cloneNode(true);
        //         const statusItem = status.find(stat => stat.id === item.statusId);
        //         const typeItem = types.find(type => type.id === item.typeId);
        //         let dateString = "";
    
        //         if(statusItem){
        //             const field = templateItem.querySelector('[field="status"]');
        //             field.textContent = statusItem.name;
        //             field.style.backgroundColor = statusItem.color;
        //         }
    
        //         if(typeItem){
        //             const field = templateItem.querySelector('[field="type"]');
        //             field.textContent = typeItem.name;
        //         }
    
        //         if(item.from !== null){
        //             const date = new Date(item.from).toLocaleDateString('ru-RU');
        //             dateString = date.toString();
        //         }
    
        //         if(item.to !== null){
        //             const date = new Date(item.to).toLocaleDateString('ru-RU');
        //             dateString += " - " + date.toString();
        //         }
                
        //         templateItem.querySelector('[field="date"]').textContent = dateString;
        //         list.append(templateItem);
                
        //     });
        // },
        // legend(dialog){
        //     const template = dialog.querySelector('[itemsTemplate]');
        //     const body = dialog.querySelector('[dialogBody]');
        //     if(!template) return;
    
        //     types.forEach(item =>{
        //         const templateItem = template.content.cloneNode(true);
        //         const el = templateItem.querySelector('[legendItem]');
        //         el.setAttribute('legendItem', item.id);
        //         el.setAttribute('tooltipe', item.name);
        //         if(item.color){
        //             el.style.backgroundColor = item.color;
        //         }else{
        //             el.style.backgroundColor = "#000";
        //         }
    
        //         el.addEventListener('click', (e) => {
        //             const legenditem = e.target.getAttribute('legendItem');
        //             const cursorDiv = document.querySelector('.cursorLegending');
    
        //             // проверяем есть ли уже созданный элемент, если нет - добавляем
        //             if(!cursorDiv){
        //                 const el = e.target.cloneNode(true);
        //                 el.setAttribute('selectLegend', true);
        //                 el.classList.remove('w-full', 'h-full');
        //                 el.classList.add('absolute', 'z-20', 'cursorLegending', 'w-8', 'h-8', 'rounded-lg', 'border', 'border-gray-200');
        //                 el.style.left = `${e.clientX + 8}px`;
        //                 el.style.top = `${e.clientY - el.offsetHeight - 2}px`;
    
        //                 // Функция для обновления позиции элемента
        //                 const updatePosition = (event) => {
        //                     el.style.left = `${event.clientX + 8}px`;
        //                     el.style.top = `${event.clientY - el.offsetHeight - 2}px`;
        //                 };
        //                 // Добавляем обработчик события mousemove
        //                 document.addEventListener('mousemove', updatePosition);
        //                 //this.initEditCalendar();
        //                 document.querySelector('body').append(el);
        //             }else if(legenditem !== cursorDiv.getAttribute('legendItem')){
        //                 cursorDiv.setAttribute('legendItem', legenditem);
        //                 cursorDiv.style.backgroundColor = e.target.style.backgroundColor;
        //             }else{
        //                 // Удаляем обработчик события mousemove и удаляем старый элемент
        //                 document.removeEventListener('mousemove', cursorDiv.updatePosition);
        //                 cursorDiv.remove();
        //             }
        //         })
    
        //         body.append(templateItem);
        //     })
        // },
        // Search(dialog){
        //     console.log('Search');
        // }
        approve(dialog){
            const currentManagerId = 1;
            const managerDepartment = departments.find(department => department.manager === currentManagerId);
            if(managerDepartment !== undefined){
                const template = dialog.querySelector('[itemsTemplate]');
                const list = dialog.querySelector('[dialogBody]');
                const usersDepartament = users.filter(user => user.departament === managerDepartment.id);

                if(usersDepartament.length > 0){
                    const needApproveUser = usersDepartament.filter(user => user.schedule.find(item => item.year === new Date().getFullYear() && item.statusId === 2) !== undefined);

                    if(needApproveUser.length > 0){
                        needApproveUser.forEach(user => {
                            const userCardEL = this.getApproveUserCard(user, template, dialog);
                            list.append(userCardEL);
                        });
                    }
                }
            }
        },
        getApproveUserCard(user, template, dialog){
            const templateItem = template.content.cloneNode(true);
                                
            // fill userCard 
            const userCardEl = templateItem.querySelector('[userCard]');
    
            if(userCardEl !== null){
                userCardEl.setAttribute('userCard', user.id);
                const imgEl = userCardEl.querySelector('img');
                const fioEl = userCardEl.querySelector('[field="fio"]');
                const linkEl = userCardEl.querySelector('a');
    
                if(imgEl !== null && user.photo !== null){
                    imgEl.setAttribute('src', user.photo)
                }
    
                if(fioEl !== null){
                    fioEl.textContent = user.fio;
                }
    
                if(linkEl !== null){
                    linkEl.setAttribute('href', '/userCard/' + user.id);
                }
            }
    
            // fill Reserved 
            const reservedEl = templateItem.querySelector('[reserved]');
    
            if(reservedEl !== null){
                const bodyEl = reservedEl.querySelector('[reservedBody]');
                const reservedTemplate = bodyEl.querySelector('[reservedTemplate]');
                const currentSchedule = user.schedule.find(item => item.year === new Date().getFullYear() && item.statusId === 2);
                if(currentSchedule !== undefined){
                    currentSchedule.data.forEach(item => {
                        const reservedTemplateItem = reservedTemplate.content.cloneNode(true);
                        let dateString = "";
    
                        if(item.from !== null){
                            const date = new Date(item.from).toLocaleDateString('ru-RU');
                            dateString = date.toString();
                        }
                
                        if(item.to !== null){
                            const date = new Date(item.to).toLocaleDateString('ru-RU');
                            dateString += " - " + date.toString();
                        }
                        reservedTemplateItem.querySelector('[field="date"]').textContent = dateString;
    
                        bodyEl.append(reservedTemplateItem)
                    })
                    
                }
    
                reservedEl.querySelector('[btn="approve"]').addEventListener('click', (e) => {
                    // TODO: requestAPI
                    currentSchedule.statusId = 3; // Согласованно
                    currentSchedule.history.push({
                        statusId: 3,
                        comment: "",
                        create: new Date().toISOString().slice(0, 10),
                        
                    });
                    // If success remove item
                    const approvesItem = e.target.closest('[approvesItem]');
                    approvesItem.remove();
                    dialog.close()
                });
    
                reservedEl.querySelector('[btn="cancel"]').addEventListener('click', (e) => {
                    const approvesItem = e.target.closest('[approvesItem]');
                    const reservedForm = approvesItem.querySelector('[reserved]');
                    const cancelForm = approvesItem.querySelector('[cancelForm]');
                    // hidden reserved form
                    reservedForm.classList.remove('flex');
                    reservedForm.classList.add('hidden');
    
                    // show comment form 
                    cancelForm.classList.remove('hidden');
                    cancelForm.classList.add('flex');
                    
                });
    
                // inite send btn
                templateItem.querySelector('[btn="send"]').addEventListener('click', (e) => {
                    const textarea = e.target.parentElement.querySelector('textarea');
                    const approvesItem = e.target.closest('[approvesItem]');
    
                    if(textarea.value !== ""){
                        currentSchedule.statusId = 4; // Отказ
                        currentSchedule.history.push({
                            statusId: 4,
                            comment: textarea.value,
                            create: new Date().toISOString().slice(0, 10),
                            
                        });
                        
                        // TODO: requestAPI
                        approvesItem.remove();
                        dialog.close()
                    }else{
                        textarea.classList.add('border-red-400');
                    }
                });
            }
            return templateItem;
        }
    }

    dialog = {
    
        // Search(){
        //     const dialog = document.querySelector('dialog[typeForm="Search"]');
        //     dialog.show();
        // },
        // UserCard(){
        //     const dialog = document.querySelector('dialog[typeForm="UserCard"]');
        //     dialog.show();
            
        // },
        // legend(){
        //     const dialog = document.querySelector('dialog[typeForm="legend"]');
        //     dialog.show();
        // },
        approve(){
            const dialog = document.querySelector('dialog[typeForm="approve"]');
            dialog.show();
        }
    }

    // initEditCalendar(){
    //     const userCalendar = document.querySelector(`[usercard="${this.currentUserId}"]`);

    //     if(userCalendar){
    //         const cells = userCalendar.querySelectorAll('[day]');
    //         cells.forEach(cell =>{
    //             cell.addEventListener('click', (e) => {
    //                 const cursorDiv = document.querySelector('.cursorLegending');
    //                 const legenditem = cursorDiv.getAttribute('legendItem');
    //                 const type = types.find(type => type.id === Number(legenditem));
    //                 const date = e.target.getAttribute('day');
    //                 const userId = userCalendar.getAttribute('userCard');
    
    //                 //this.addSchedule(date, userId, type.id);
    //             });
    //         });
    //     }else{
    //         console.error('Календарь не найден: ', this.currentUserId);
    //     }
    // }

    initDialog(){

        this.btnDialogs.forEach(btn =>{
            btn.addEventListener('click', (e) => {
                const methodName = btn.getAttribute('callDialog');
    
                if (this.dialog[methodName] || this.dialog[methodName] === 'function') {
                    this.dialog[methodName]();
                } else {
                    console.error(`Не найдено окно "${methodName}"`);
                }
    
            });
        });

        this.dialogs.forEach(dialog => {
            let isDragging = false;
            let offsetX, offsetY;
            const header = dialog.querySelector('[dialogHeader]');
            const close = dialog.querySelector('[dialogClose]');
            const typeForm = dialog.getAttribute('typeForm');
    
            if(!header) return;
    
            if (this.fillDialog[typeForm] || this.fillDialog[typeForm] === 'function') {
                this.fillDialog[typeForm](dialog);
            } 
            // Обработчик для мыши
            header.addEventListener('mousedown', (e) => {
                isDragging = true;
                offsetX = e.clientX - dialog.offsetLeft;
                offsetY = e.clientY - dialog.offsetTop;
            });
        
            // Обработчик для touch-устройств
            header.addEventListener('touchstart', (e) => {
                isDragging = true;
                offsetX = e.touches[0].clientX - dialog.offsetLeft;
                offsetY = e.touches[0].clientY - dialog.offsetTop;
            });
        
            // Перемещение для мыши
            document.addEventListener('mousemove', (e) => {
                if (isDragging) {
                    let newLeft = e.clientX - offsetX;
                    let newTop = e.clientY - offsetY;
        
                    // Ограничение по горизонтали
                    if (newLeft < 0) newLeft = 0;
                    if (newLeft + dialog.offsetWidth > window.innerWidth) {
                        newLeft = window.innerWidth - dialog.offsetWidth;
                    }
        
                    // Ограничение по вертикали
                    if (newTop < 0) newTop = 0;
                    if (newTop + dialog.offsetHeight > window.innerHeight) {
                        newTop = window.innerHeight - dialog.offsetHeight;
                    }
        
                    dialog.style.left = `${newLeft}px`;
                    dialog.style.top = `${newTop}px`;
                }
            });
        
            // Перемещение для touch-устройств
            document.addEventListener('touchmove', (e) => {
                if (isDragging) {
                    let newLeft = e.touches[0].clientX - offsetX;
                    let newTop = e.touches[0].clientY - offsetY;
        
                    // Ограничение по горизонтали и вертикали
                    if (newLeft < 0) newLeft = 0;
                    if (newLeft + dialog.offsetWidth > window.innerWidth) {
                        newLeft = window.innerWidth - dialog.offsetWidth;
                    }
                    if (newTop < 0) newTop = 0;
                    if (newTop + dialog.offsetHeight > window.innerHeight) {
                        newTop = window.innerHeight - dialog.offsetHeight;
                    }
        
                    dialog.style.left = `${newLeft}px`;
                    dialog.style.top = `${newTop}px`;
                }
            });
        
            // Завершение перетаскивания
            document.addEventListener('mouseup', () => {
                isDragging = false;
            });
        
            document.addEventListener('touchend', () => {
                isDragging = false;
            });
    
            close.addEventListener('click', () => {
                dialog.close()
            })
        });

    }

}