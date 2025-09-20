TYPE=VIEW
query=select `ej`.`id` AS `employee_id`,concat(`ej`.`first_name`,\' \',`ej`.`last_name`) AS `full_name`,ifnull(sum(`ep`.`amount_due`),0) AS `total_due`,ifnull(sum(`ep`.`amount_paid`),0) AS `total_paid`,ifnull(sum(`ep`.`amount_due`),0) - ifnull(sum(`ep`.`amount_paid`),0) AS `remaining` from (`couture`.`employee_j` `ej` left join `couture`.`employee_payments` `ep` on(`ej`.`id` = `ep`.`employee_id`)) group by `ej`.`id`
md5=779ece6778c7bac5814a25f1ef769a5c
updatable=0
algorithm=0
definer_user=root
definer_host=localhost
suid=2
with_check_option=0
timestamp=0001754247789055271
create-version=2
source=select\n    `ej`.`id` as `employee_id`,\n    concat(`ej`.`first_name`, \' \', `ej`.`last_name`) as `full_name`,\n    ifnull(sum(`ep`.`amount_due`), 0) as `total_due`,\n    ifnull(sum(`ep`.`amount_paid`), 0) as `total_paid`,\n    ifnull(sum(`ep`.`amount_due`), 0) - ifnull(sum(`ep`.`amount_paid`), 0) as `remaining`\nfrom\n    (`couture`.`employee_j` `ej`\nleft join `couture`.`employee_payments` `ep` on\n    (`ej`.`id` = `ep`.`employee_id`))\ngroup by\n    `ej`.`id`
client_cs_name=utf8mb4
connection_cl_name=utf8mb4_uca1400_ai_ci
view_body_utf8=select `ej`.`id` AS `employee_id`,concat(`ej`.`first_name`,\' \',`ej`.`last_name`) AS `full_name`,ifnull(sum(`ep`.`amount_due`),0) AS `total_due`,ifnull(sum(`ep`.`amount_paid`),0) AS `total_paid`,ifnull(sum(`ep`.`amount_due`),0) - ifnull(sum(`ep`.`amount_paid`),0) AS `remaining` from (`couture`.`employee_j` `ej` left join `couture`.`employee_payments` `ep` on(`ej`.`id` = `ep`.`employee_id`)) group by `ej`.`id`
mariadb-version=110802
