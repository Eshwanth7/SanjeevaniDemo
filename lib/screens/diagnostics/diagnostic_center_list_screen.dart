import 'package:flutter/material.dart';
import '../../models/cart_item.dart';
import '../../models/diagnostic_center.dart';
import '../../models/diagnostic_test.dart';
import 'test_list_sheet.dart';
import 'cart_sheet.dart';

class DiagnosticCenterListScreen extends StatefulWidget {
  const DiagnosticCenterListScreen({super.key});

  @override
  State<DiagnosticCenterListScreen> createState() =>
      _DiagnosticCenterListScreenState();
}

class _DiagnosticCenterListScreenState
    extends State<DiagnosticCenterListScreen> {
  final List<CartItem> cart = [];

  final centers = [
    DiagnosticCenter(
      name: 'City Diagnostics',
      address: 'Health Street',
      distance: 1.5,
      tests: [
        DiagnosticTest(
          name: 'CBC',
          description: 'Blood analysis',
          price: 500,
        ),
      ],
    ),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Diagnostic Centers'),
        actions: [
          IconButton(
            icon: const Icon(Icons.shopping_cart),
            onPressed: cart.isEmpty
                ? null
                : () => showModalBottomSheet(
                      context: context,
                      builder: (_) => CartSheet(
                        cartItems: cart,
                        onBookAppointment: () {},
                      ),
                    ),
          )
        ],
      ),
      body: ListView.builder(
        itemCount: centers.length,
        itemBuilder: (_, i) {
          return ListTile(
            title: Text(centers[i].name),
            onTap: () => showModalBottomSheet(
              context: context,
              builder: (_) => TestListSheet(
                center: centers[i],
                onAddToCart: (test) {
                  setState(() {
                    cart.add(CartItem(test: test, center: centers[i]));
                  });
                },
              ),
            ),
          );
        },
      ),
    );
  }
}
