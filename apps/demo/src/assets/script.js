console.log('Demo app script loaded');

document.addEventListener('DOMContentLoaded', () => {
    const propertyList = document.getElementById('property-list');

    if (propertyList) {
        console.log('Fetching properties...');
        const xhr = new XMLHttpRequest();
        xhr.open('GET', '/api/properties', true);

        xhr.onload = function () {
            if (this.status === 200) {
                try {
                    const properties = JSON.parse(this.responseText);
                    console.log('Properties loaded:', properties);

                    if (properties.length === 0) {
                        propertyList.innerHTML = '<p>No properties found.</p>';
                        return;
                    }

                    let html = '';
                    properties.forEach(property => {
                        html += `
                            <div class="property-card">
                                <h3>${property.title}</h3>
                                <p><strong>Price:</strong> $${property.price.toLocaleString()}</p>
                                <p><strong>Location:</strong> ${property.location}</p>
                                <p>${property.description}</p>
                            </div>
                        `;
                    });
                    propertyList.innerHTML = html;
                } catch (e) {
                    console.error('Error parsing JSON:', e);
                    propertyList.innerHTML = '<p>Error loading properties.</p>';
                }
            } else {
                console.error('Error fetching properties:', this.statusText);
                propertyList.innerHTML = '<p>Error fetching properties.</p>';
            }
        };

        xhr.onerror = function () {
            console.error('Network error occurred');
            propertyList.innerHTML = '<p>Network error loading properties.</p>';
        };

        xhr.send();
    }
});
