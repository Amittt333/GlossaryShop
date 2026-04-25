Ofrom flask import Flask, render_template, request, jsonify
from flask_sqlalchemy import SQLAlchemy
import os

app = Flask(__name__)

# Database Configuration (SQLite)
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'database.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# Product Model (Database Table)
class Product(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    cat = db.Column(db.String(50), nullable=False)
    price = db.Column(db.Integer, nullable=False)
    rating = db.Column(db.Float, default=4.5)
    reviews = db.Column(db.Integer, default=0)
    badge = db.Column(db.String(50))
    desc = db.Column(db.Text, nullable=False)
    color = db.Column(db.String(20))
    emoji = db.Column(db.String(10))

    def to_dict(self):
        return {
            "id": self.id, "name": self.name, "cat": self.cat,
            "price": self.price, "rating": self.rating, "reviews": self.reviews,
            "badge": self.badge, "desc": self.desc, "color": self.color, "emoji": self.emoji
        }

# Create Database
with app.app_context():
    db.create_all()

# --- ROUTES ---

# 1. Home Page Render
@app.route('/')
def index():
    return render_template('index.html')

# 2. Get All Products
@app.route('/api/products', methods=['GET'])
def get_products():
    products = Product.query.all()
    return jsonify([p.to_dict() for p in products])

# 3. Add New Product
@app.route('/api/products', methods=['POST'])
def add_product():
    data = request.json
    new_product = Product(
        name=data['name'], cat=data['cat'], price=data['price'],
        rating=data.get('rating', 4.5), reviews=data.get('reviews', 0),
        badge=data['badge'], desc=data['desc'], color=data['color'], emoji=data['emoji']
    )
    db.session.add(new_product)
    db.session.commit()
    return jsonify({"message": "Product added successfully!"}), 201

# 4. Update Product
@app.route('/api/products/<int:id>', methods=['PUT'])
def update_product(id):
    data = request.json
    p = Product.query.get_or_404(id)
    p.name = data['name']
    p.cat = data['cat']
    p.price = data['price']
    p.badge = data['badge']
    p.desc = data['desc']
    p.color = data['color']
    p.emoji = data['emoji']
    db.session.commit()
    return jsonify({"message": "Product updated!"})

# 5. Delete Product
@app.route('/api/products/<int:id>', methods=['DELETE'])
def delete_product(id):
    p = Product.query.get_or_404(id)
    db.session.delete(p)
    db.session.commit()
    return jsonify({"message": "Product deleted!"})

if __name__ == '__main__':
    app.run(debug=True)