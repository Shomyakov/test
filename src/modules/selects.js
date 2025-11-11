const initSelect = () => {
    const fillSelect = (el, data, fieldName) => {
        // обращаемся к шаблону
        const template = el.querySelector('[itemsTemplate]');
        const body = el.querySelector('ul');
        // очищаем список
        body.innerHTML = '';
    
        if(!template) return;
    
        data.forEach(item =>{
            // Клонируем шаблон и добавляем в body
            const templateItem = template.content.cloneNode(true)
            
            const container = templateItem.querySelector('li');

            if(fieldName === "employee"){
                templateItem.querySelector('p[field="fio"]').textContent = item.fio;
                templateItem.querySelector('p[field="jobTitle"]').textContent = item.jobTitle;
                templateItem.querySelector('img[field="photo"]').src = item.photo;

            }else{
                const fieldName = templateItem.querySelector('p[field="name"]');
                if(fieldName !== null){
                    fieldName.textContent = item.name;
                    container.setAttribute('data-value', item.id);
                }
                
            }
            
            // Добавляем обработчик события
            if (container) {
                // Добавляем обработчик события
                container.addEventListener('click', () => {
                    const input = el.querySelector('input');
                    if(fieldName === "employee"){
                        input.value = item.fio;
                        input.setAttribute("value", item.fio)
                    }else{
                        input.value = item.name;
                        input.setAttribute("data-id", item.id)
                        input.setAttribute("value", item.name)
                    }
                    var event = new Event('change');
                    // Dispatch it.
                    input.dispatchEvent(event);
                });
            }

            body.append(templateItem)
        });
    }
    
    const requestsInfo = {
        employee(fio){
            if(!fio) return users;
            return users.filter(item => item.fio.includes(fio));
        },
        departaments(name){
            if(!name) return departments;
            return departments.filter(item => item.name.includes(name));
        },
        year(name){
            if(!name) return years;
            return years.filter(item => item.name.includes(name));
        },
        month(name){
            if(!name) return months;
            return months.filter(item => item.name.includes(name));
        },
        otdel(){
            
        }
    }

    const selects = document.querySelectorAll('[data-select]');
    selects.forEach(el =>{
        const field = el.getAttribute('data-select');
        if (requestsInfo[field] && typeof requestsInfo[field] === 'function') {
            fillSelect(el, requestsInfo[field](), field);
        } else {
            console.error(`Не удалось найти данные "${field}"`);
        }

        el.addEventListener('input', (e) => {
            fillSelect(el, requestsInfo[field](e.target.value), field);
            
        })
    })

}