import 'package:flutter/material.dart';
import '../../models/cart_item.dart';

class CartSheet extends StatelessWidget {
  final List<CartItem> cartItems;
  final VoidCallback onBookAppointment;

  const CartSheet({
    super.key,
    required this.cartItems,
    required this.onBookAppointment,
  });

  @override
  Widget build(BuildContext context) {
    final total = cartItems.fold(0.0, (s, i) => s + i.test.price);

    return Padding(
      padding: const EdgeInsets.all(16),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          const Text('Your Cart', style: TextStyle(fontSize: 18)),
          ...cartItems.map((e) => ListTile(
                title: Text(e.test.name),
                trailing: Text('₹${e.test.price}'),
              )),
          Text('Total: ₹$total'),
          ElevatedButton(
            onPressed: onBookAppointment,
            child: const Text('Book Appointment'),
          ),
        ],
      ),
    );
  }
}
